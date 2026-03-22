import boto3
import time

from ..base import ComputeDriver

BOOTSTRAP_SCRIPT_TEMPLATE = """#!/bin/bash
set -e
export ANALYSIS_ID={analysis_id}
export TEMPORAL_HOST={temporal_host}
export DJANGO_API_URL={django_api_url}
export STORAGE_BUCKET={storage_bucket}
export STORAGE_REGION={storage_region}

# Install worker dependencies
pip install temporalio boto3 requests django djangorestframework pyyaml

# Pull worker code from API server
curl -o /tmp/analysis_worker.py "$DJANGO_API_URL/internal/worker-script/"

python /tmp/analysis_worker.py $ANALYSIS_ID
"""


class EC2Driver(ComputeDriver):
    def __init__(self, config: dict):
        self._config = config
        self._ec2 = boto3.client('ec2', region_name=config.get('region', 'us-east-1'))

    def provision(self, analysis_id: str, config: dict) -> str:
        user_data = BOOTSTRAP_SCRIPT_TEMPLATE.format(
            analysis_id=analysis_id,
            temporal_host=config.get('temporal_host', ''),
            django_api_url=config.get('django_api_url', ''),
            storage_bucket=config.get('storage_bucket', ''),
            storage_region=config.get('storage_region', 'us-east-1'),
        )
        response = self._ec2.run_instances(
            ImageId=self._config['ami_id'],
            InstanceType=self._config.get('instance_type', 't3.xlarge'),
            MinCount=1,
            MaxCount=1,
            SubnetId=self._config['subnet_id'],
            SecurityGroupIds=[self._config['security_group_id']],
            IamInstanceProfile={'Name': self._config['iam_instance_profile']},
            UserData=user_data,
            TagSpecifications=[{
                'ResourceType': 'instance',
                'Tags': [
                    {'Key': 'Name', 'Value': f'basepair-analysis-{analysis_id}'},
                    {'Key': 'basepair:analysis_id', 'Value': analysis_id},
                ],
            }],
        )
        return response['Instances'][0]['InstanceId']

    def run_bootstrap(self, instance_id: str, script: str) -> None:
        # On EC2 bootstrap is handled via UserData — this is a no-op
        pass

    def terminate(self, instance_id: str) -> None:
        self._ec2.terminate_instances(InstanceIds=[instance_id])

    def get_status(self, instance_id: str) -> str:
        response = self._ec2.describe_instances(InstanceIds=[instance_id])
        reservations = response.get('Reservations', [])
        if not reservations:
            return 'terminated'
        state = reservations[0]['Instances'][0]['State']['Name']
        # Normalize to our status vocabulary
        mapping = {
            'pending': 'pending',
            'running': 'running',
            'shutting-down': 'terminated',
            'terminated': 'terminated',
            'stopping': 'terminated',
            'stopped': 'terminated',
        }
        return mapping.get(state, state)

"""
Management command to load module and pipeline definitions from YAML files.

Usage:
    python manage.py load_registry
    python manage.py load_registry --path ./registry
    python manage.py load_registry --clear   # drop all existing records first
"""
import os
import yaml
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError

from apps.registry.models import Module, ModuleParameter, Pipeline, PipelineStep


DEFAULT_REGISTRY_PATH = Path(__file__).resolve().parents[6] / 'registry'


class Command(BaseCommand):
    help = 'Load module and pipeline definitions from YAML files'

    def add_arguments(self, parser):
        parser.add_argument(
            '--path',
            type=str,
            default=str(DEFAULT_REGISTRY_PATH),
            help='Path to registry directory containing modules/ and pipelines/ subdirs',
        )
        parser.add_argument(
            '--clear',
            action='store_true',
            help='Clear all existing modules and pipelines before loading',
        )

    def handle(self, *args, **options):
        registry_path = Path(options['path'])
        if not registry_path.exists():
            raise CommandError(f'Registry path does not exist: {registry_path}')

        if options['clear']:
            self.stdout.write('Clearing existing registry...')
            PipelineStep.objects.all().delete()
            Pipeline.objects.all().delete()
            ModuleParameter.objects.all().delete()
            Module.objects.all().delete()

        modules_loaded = self._load_modules(registry_path / 'modules')
        pipelines_loaded = self._load_pipelines(registry_path / 'pipelines')

        self.stdout.write(self.style.SUCCESS(
            f'Registry loaded: {modules_loaded} modules, {pipelines_loaded} pipelines'
        ))

    def _load_modules(self, modules_dir: Path) -> int:
        if not modules_dir.exists():
            self.stdout.write(f'No modules directory at {modules_dir}, skipping.')
            return 0

        count = 0
        for yaml_file in sorted(modules_dir.glob('*.yaml')):
            with open(yaml_file) as f:
                data = yaml.safe_load(f)
            self._upsert_module(data)
            self.stdout.write(f'  Loaded module: {data["name"]} v{data["version"]}')
            count += 1
        return count

    def _upsert_module(self, data: dict):
        resources = data.get('resources', {})
        module, _ = Module.objects.update_or_create(
            id=data['id'],
            defaults={
                'name': data['name'],
                'version': str(data['version']),
                'tool_name': data.get('tool_name', data['name']),
                'description': data.get('description', ''),
                'category': data.get('category', 'other'),
                'input_formats': data.get('input_formats', []),
                'output_formats': data.get('output_formats', []),
                'command_template': data.get('command_template', ''),
                'docker_image': data.get('docker_image', ''),
                'resources_vcpus': resources.get('vcpus', 1),
                'resources_memory_gb': resources.get('memory_gb', 4),
                'resources_typical_runtime_minutes': resources.get('typical_runtime_minutes', 30),
            },
        )
        # Sync parameters
        existing_names = set(module.parameters.values_list('name', flat=True))
        incoming_names = set()
        for param in data.get('parameters', []):
            incoming_names.add(param['name'])
            ModuleParameter.objects.update_or_create(
                module=module,
                name=param['name'],
                defaults={
                    'type': param['type'],
                    'default': param['default'],
                    'description': param.get('description', ''),
                    'options': param.get('options'),
                },
            )
        # Remove parameters no longer in YAML
        removed = existing_names - incoming_names
        if removed:
            module.parameters.filter(name__in=removed).delete()

    def _load_pipelines(self, pipelines_dir: Path) -> int:
        if not pipelines_dir.exists():
            self.stdout.write(f'No pipelines directory at {pipelines_dir}, skipping.')
            return 0

        count = 0
        for yaml_file in sorted(pipelines_dir.glob('*.yaml')):
            with open(yaml_file) as f:
                data = yaml.safe_load(f)
            self._upsert_pipeline(data)
            self.stdout.write(f'  Loaded pipeline: {data["name"]} v{data["version"]}')
            count += 1
        return count

    def _upsert_pipeline(self, data: dict):
        resources = data.get('resources', {})
        pipeline, _ = Pipeline.objects.update_or_create(
            id=data['id'],
            defaults={
                'name': data['name'],
                'version': str(data['version']),
                'description': data.get('description', ''),
                'genome_references': data.get('genome_references', []),
                'input_sample_types': data.get('input_sample_types', []),
                'estimated_runtime_minutes': data.get('estimated_runtime_minutes', 0),
                'resources_vcpus': resources.get('vcpus', 1),
                'resources_memory_gb': resources.get('memory_gb', 4),
                'resources_storage_gb': resources.get('storage_gb', 50),
                'maintainer': data.get('maintainer', ''),
            },
        )
        # Rebuild steps
        pipeline.steps.all().delete()
        for step in data.get('steps', []):
            try:
                module = Module.objects.get(id=step['module_id'])
            except Module.DoesNotExist:
                raise CommandError(
                    f"Pipeline '{pipeline.name}': module '{step['module_id']}' not found. "
                    f"Load modules before pipelines."
                )
            PipelineStep.objects.create(
                pipeline=pipeline,
                order=step['order'],
                module=module,
                description=step.get('description', ''),
                parameter_overrides=step.get('parameter_overrides', {}),
            )

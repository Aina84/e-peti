from django.core.management.base import BaseCommand
from api.models import Category
from django.utils.text import slugify

class Command(BaseCommand):
    help = 'Seeds the database with default categories'

    def handle(self, *args, **kwargs):
        categories = [
            'Politique',
            'Culturel',
            'Environnemental',
            'Education',
            'Economie',
            'Social'
        ]
        
        for name in categories:
            category, created = Category.objects.get_or_create(
                name=name,
                defaults={'slug': slugify(name)}
            )
            if created:
                self.stdout.write(self.style.SUCCESS(f'Category "{name}" created'))
            else:
                self.stdout.write(self.style.WARNING(f'Category "{name}" already exists'))

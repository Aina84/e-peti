from django.db import migrations
from django.utils.text import slugify

def add_categories(apps, schema_editor):
    Category = apps.get_model('api', 'Category')
    categories = [
        {'name': 'Politique', 'icon': 'landmark'},
        {'name': 'Environnement', 'icon': 'leaf'},
        {'name': 'Santé', 'icon': 'heart-pulse'},
        {'name': 'Éducation', 'icon': 'graduation-cap'},
        {'name': 'Droits de l\'homme', 'icon': 'users'},
        {'name': 'Justice', 'icon': 'scale'},
        {'name': 'Économie', 'icon': 'trending-up'},
        {'name': 'Culture', 'icon': 'theater'},
        {'name': 'Sport', 'icon': 'trophy'},
        {'name': 'Technologie', 'icon': 'cpu'},
        {'name': 'Animaux', 'icon': 'paw-print'},
        {'name': 'Local', 'icon': 'map-pin'},
    ]
    for cat in categories:
        Category.objects.get_or_create(
            name=cat['name'],
            defaults={
                'icon': cat['icon'],
                'slug': slugify(cat['name'])
            }
        )

def remove_categories(apps, schema_editor):
    Category = apps.get_model('api', 'Category')
    names = [
        'Politique', 'Environnement', 'Santé', 'Éducation', 
        'Droits de l\'homme', 'Justice', 'Économie', 'Culture', 
        'Sport', 'Technologie', 'Animaux', 'Local'
    ]
    Category.objects.filter(name__in=names).delete()

class Migration(migrations.Migration):

    dependencies = [
        ('api', '0001_initial'),
    ]

    operations = [
        migrations.RunPython(add_categories, remove_categories),
    ]

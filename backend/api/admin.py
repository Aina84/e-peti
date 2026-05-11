from django.contrib import admin
from .models import User, Category, Petition, Signature, Question, Notification

admin.site.register(User)
admin.site.register(Category)
admin.site.register(Petition)
admin.site.register(Signature)
admin.site.register(Question)
admin.site.register(Notification)

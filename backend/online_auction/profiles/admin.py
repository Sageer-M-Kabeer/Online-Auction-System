from django.contrib import admin
from .models import UserProfile, UserFeedback


admin.site.register(UserProfile)
admin.site.register(UserFeedback)

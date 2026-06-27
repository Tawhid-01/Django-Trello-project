from django.contrib import admin
from .models import Task

# Register your models here.

class TaskAdmin(admin.ModelAdmin):
    class TaskAdmin(admin.ModelAdmin):
     list_display = ['title', 'list']  
     list_filter = ['list']
     ordering = ['due_date']           
admin.site.register(Task, TaskAdmin)
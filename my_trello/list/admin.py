from django.contrib import admin
from .models import List

# Register your models here.
from django.contrib import admin
from .models import Board

class ListAdmin(admin.ModelAdmin):
    list_display = ('title', 'board__name', 'created_at', 'updated_at',  'owner')
    list_filter = ('board__name')
    search_fields = ('title', 'board__name')
    ordering = ('-created_at',)


admin.site.register(List)
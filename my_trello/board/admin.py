from django.contrib import admin
from .models import Board

class BoardAdmin(admin.ModelAdmin):
    list_display = ('name', 'description', 'created_at', 'updated_at', 'is_archived', 'owner')
    search_fields = ('name', 'description')
    ordering = ('-created_at',)

admin.site.register(Board, BoardAdmin)
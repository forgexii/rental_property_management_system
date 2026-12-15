"""URL routing for the property app."""

from django.urls import path
from . import views

app_name = 'property'

urlpatterns = [
    path('', views.property_list_view, name='list'),
    path('create/', views.property_create_view, name='create'),
    path('<int:pk>/', views.property_detail_view, name='detail'),
    path('<int:pk>/edit/', views.property_update_view, name='edit'),
    path('<int:pk>/delete/', views.property_delete_view, name='delete'),
]

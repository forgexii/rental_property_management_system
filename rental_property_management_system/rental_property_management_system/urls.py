"""Root URL configuration for rental_property_management_system project."""

from django.contrib import admin
from django.urls import include, path
from django.views.generic import RedirectView

urlpatterns = [
    path('admin/', admin.site.urls),

    # Redirect root traffic straight to the portfolio dashboard
    path('', RedirectView.as_view(pattern_name='dashboard:home', permanent=False), name='root'),

    # App route namespaces
    path('accounts/', include('accounts.urls')),
    path('dashboard/', include('dashboard.urls')),
    path('properties/', include('property.urls')),
]

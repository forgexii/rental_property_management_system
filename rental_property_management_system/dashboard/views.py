"""Views for the dashboard app.

These views render the portfolio overview dashboard and business-logic
automation screens.
"""

from django.shortcuts import render


def dashboard_view(request):
    """Render the main portfolio overview dashboard."""
    return render(request, 'dashboard/dashboard.html')


def automations_view(request):
    """Render the automated business rules configuration and simulator page."""
    return render(request, 'dashboard/automations.html')

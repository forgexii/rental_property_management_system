"""Views for the property app.

These views render the property CRUD templates (list, detail, create/edit form,
and delete confirmation) without database queries yet.
"""

from django.shortcuts import render


def property_list_view(request):
    """Render the overseen properties list view."""
    return render(request, 'property/property_list.html')


def property_detail_view(request, pk):
    """Render the detail view for a selected property."""
    return render(request, 'property/property_detail.html', {'property_id': pk})


def property_create_view(request):
    """Render the create property form view."""
    return render(request, 'property/property_form.html', {'is_edit': False})


def property_update_view(request, pk):
    """Render the edit property form view for a given property ID."""
    return render(
        request,
        'property/property_form.html',
        {'property_id': pk, 'is_edit': True},
    )


def property_delete_view(request, pk):
    """Render the delete confirmation page for a given property ID."""
    return render(request, 'property/property_confirm_delete.html', {'property_id': pk})

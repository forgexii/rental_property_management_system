"""Views for the accounts app.

These views render the account and authentication templates without
enforcing persistence or authentication backend logic yet.
"""

from django.shortcuts import redirect, render


def login_view(request):
    """Render the user sign-in page."""
    return render(request, 'accounts/login.html')


def register_view(request):
    """Render the new account registration page."""
    return render(request, 'accounts/register.html')


def profile_view(request):
    """Render the manager profile and notification preferences page."""
    return render(request, 'accounts/profile.html')


def logout_view(request):
    """Redirect sign-out requests back to the login page."""
    return redirect('accounts:login')

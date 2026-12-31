<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckAdminRole
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user) {
            return $request->expectsJson() ? abort(401) : redirect()->guest(route('login'));
        }

        if (! in_array($user->role, ['admin', 'super_admin'], true)) {
            return $request->expectsJson() || $request->is('admin/api/*')
                ? abort(403)
                : redirect('/izisobanuye');
        }

        return $next($request);
    }
}

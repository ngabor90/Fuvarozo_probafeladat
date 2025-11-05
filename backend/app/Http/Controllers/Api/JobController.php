<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Job;
use Illuminate\Http\Request;
use App\Notifications\JobFailedNotification;
use App\Models\User;
class JobController extends Controller
{
    // Összes munka listázása (Admin: összes, Fuvarozó: csak sajátjai)
    public function index(Request $request)
{
    $user = $request->user();
    
    $query = Job::with('user.vehicle');

    // Ha fuvarozó, csak a saját munkáit látja
    if ($user->isDriver()) {
        $query->where('user_id', $user->id);
    }

    // Státusz szerinti szűrés (opcionális)
    if ($request->has('status')) {
        $query->where('status', $request->status);
    }

    // Státusz szerinti rendezés + ID szerint csökkenő
    $jobs = $query->orderByRaw("
        CASE status
            WHEN 'assigned' THEN 1
            WHEN 'in_progress' THEN 2
            WHEN 'completed' THEN 3
            WHEN 'failed' THEN 4
        END
    ")->orderBy('id', 'desc')->get();

    return response()->json($jobs);
}

    // Új munka létrehozása (csak admin)
    public function store(Request $request)
{
    if (!$request->user()->isAdmin()) {
        return response()->json(['message' => 'Unauthorized'], 403);
    }

    $validated = $request->validate([
        'pickup_address' => 'required|string',
        'delivery_address' => 'required|string',
        'recipient_name' => 'required|string',
        'recipient_phone' => 'required|string',
        'user_id' => 'nullable|exists:users,id',
    ]);

    $job = Job::create($validated);

    return response()->json($job->load('user'), 201);
}

    // Munka megtekintése
    public function show(Request $request, Job $job)
    {
        $user = $request->user();

        // Fuvarozó csak a saját munkáját láthatja
        if ($user->isDriver() && $job->user_id !== $user->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return response()->json($job->load('user.vehicle'));
    }

    // Munka módosítása (csak admin)
    public function update(Request $request, Job $job)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'pickup_address' => 'string',
            'delivery_address' => 'string',
            'recipient_name' => 'string',
            'recipient_phone' => 'string',
            'user_id' => 'nullable|exists:users,id',
            'status' => 'in:assigned,in_progress,completed,failed',
        ]);

        $job->update($validated);

        return response()->json($job->load('user'));
    }

    // Munka törlése (csak admin)
    public function destroy(Request $request, Job $job)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $job->delete();

        return response()->json(['message' => 'Job deleted successfully']);
    }

    // Státusz frissítése (fuvarozó is használhatja)
    public function updateStatus(Request $request, Job $job)
{
    $user = $request->user();

    // Fuvarozó csak a saját munkája státuszát módosíthatja
    if ($user->isDriver() && $job->user_id !== $user->id) {
        return response()->json(['message' => 'Unauthorized'], 403);
    }

    $validated = $request->validate([
        'status' => 'required|in:assigned,in_progress,completed,failed',
    ]);

    $oldStatus = $job->status;
    $job->update(['status' => $validated['status']]);

    // Ha sikertelen lett, értesítsd az adminokat
    if ($validated['status'] === 'failed' && $oldStatus !== 'failed') {
        $admins = User::where('role', 'admin')->get();
        
        foreach ($admins as $admin) {
            $admin->notify(new JobFailedNotification($job));
        }
    }

    return response()->json($job->load('user'));
}
}
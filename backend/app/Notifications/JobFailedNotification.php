<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use App\Models\Job;

class JobFailedNotification extends Notification
{
    use Queueable;

    protected $job;

    public function __construct(Job $job)
    {
        $this->job = $job;
    }

    // Csak database channel
    public function via($notifiable)
    {
        return ['database'];
    }

    public function toDatabase($notifiable)
    {
        return [
            'job_id' => $this->job->id,
            'message' => 'Sikertelen munka: #' . $this->job->id,
            'pickup_address' => $this->job->pickup_address,
            'delivery_address' => $this->job->delivery_address,
            'recipient_name' => $this->job->recipient_name,
            'driver_name' => $this->job->user ? $this->job->user->name : 'Nincs hozzárendelve',
        ];
    }
}
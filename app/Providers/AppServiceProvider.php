<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use App\Models\Materi;
use App\Observers\MateriObserver;
class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
         Materi::observe(MateriObserver::class);
    }
}

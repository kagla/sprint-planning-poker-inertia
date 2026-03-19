<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\RoomController;
use App\Http\Controllers\StoryController;
use App\Http\Controllers\VoteController;
use Illuminate\Support\Facades\Route;

Route::get('/', [RoomController::class, 'index'])->name('home');
Route::post('/rooms', [RoomController::class, 'store'])->name('rooms.store');
Route::get('/rooms/{code}', [RoomController::class, 'show'])->name('rooms.show');
Route::post('/rooms/{code}/join', [RoomController::class, 'join'])->name('rooms.join');

Route::post('/rooms/{code}/stories', [StoryController::class, 'store'])->name('stories.store');
Route::patch('/stories/{story}', [StoryController::class, 'update'])->name('stories.update');
Route::delete('/stories/{story}', [StoryController::class, 'destroy'])->name('stories.destroy');

Route::post('/stories/{story}/reveal', [StoryController::class, 'reveal'])->name('stories.reveal');
Route::post('/stories/{story}/reset', [StoryController::class, 'reset'])->name('stories.reset');

Route::post('/stories/{story}/vote', [VoteController::class, 'store'])->name('votes.store');

Route::get('/dashboard', function () {
    return \Inertia\Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';

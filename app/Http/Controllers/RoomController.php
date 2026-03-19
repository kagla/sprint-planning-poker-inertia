<?php

namespace App\Http\Controllers;

use App\Models\Room;
use App\Models\Participant;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class RoomController extends Controller
{
    public function index()
    {
        return Inertia::render('Home');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'nickname' => 'required|string|max:255',
        ]);

        do {
            $code = strtoupper(Str::random(6));
        } while (Room::where('code', $code)->exists());

        $room = Room::create([
            'code' => $code,
            'name' => $validated['name'],
            'created_by' => $validated['nickname'],
            'status' => 'active',
        ]);

        $participant = Participant::create([
            'room_id' => $room->id,
            'nickname' => $validated['nickname'],
            'is_host' => true,
        ]);

        $request->session()->put("participant_{$room->code}", $participant->id);

        return redirect()->route('rooms.show', $room->code);
    }

    public function show(Request $request, string $code)
    {
        $room = Room::where('code', $code)
            ->with(['participants', 'stories' => fn ($q) => $q->orderBy('order'), 'stories.votes'])
            ->firstOrFail();

        $participantId = $request->session()->get("participant_{$code}");
        $currentParticipant = $participantId
            ? $room->participants->firstWhere('id', $participantId)
            : null;

        // revealed 상태 스토리도 currentStory로 보여줌 (결과 화면 유지)
        $currentStory = $room->stories->firstWhere('status', 'voting')
            ?? $room->stories->sortByDesc('updated_at')->firstWhere('status', 'revealed');

        $myVote = null;
        if ($currentStory && $participantId) {
            $myVote = $currentStory->votes->firstWhere('participant_id', $participantId);
        }

        return Inertia::render('Room/Show', [
            'room' => $room,
            'participants' => $room->participants,
            'stories' => $room->stories,
            'currentStory' => $currentStory,
            'myVote' => $myVote,
            'currentParticipant' => $currentParticipant,
            'voteStats' => $request->session()->get('voteStats'),
        ]);
    }

    public function join(Request $request, string $code)
    {
        $validated = $request->validate([
            'nickname' => 'required|string|max:255',
        ]);

        $room = Room::where('code', $code)->firstOrFail();

        $exists = $room->participants()
            ->where('nickname', $validated['nickname'])
            ->exists();

        if ($exists) {
            return back()->withErrors([
                'nickname' => '이미 사용 중인 닉네임입니다.',
            ]);
        }

        $participant = Participant::create([
            'room_id' => $room->id,
            'nickname' => $validated['nickname'],
            'is_host' => false,
        ]);

        $request->session()->put("participant_{$code}", $participant->id);

        return redirect()->route('rooms.show', $room->code);
    }
}

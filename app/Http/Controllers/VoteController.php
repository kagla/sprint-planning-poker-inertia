<?php

namespace App\Http\Controllers;

use App\Models\Story;
use App\Models\Vote;
use Illuminate\Http\Request;

class VoteController extends Controller
{
    public function store(Request $request, Story $story)
    {
        $validated = $request->validate([
            'point' => 'required|string|max:10',
        ]);

        $room = $story->room;
        $participantId = $request->session()->get("participant_{$room->code}");

        if (! $participantId) {
            abort(403, '참가자 정보를 찾을 수 없습니다.');
        }

        if ($story->status !== 'voting') {
            return back()->withErrors(['story' => '현재 투표가 진행 중이 아닙니다.']);
        }

        Vote::updateOrCreate(
            [
                'story_id' => $story->id,
                'participant_id' => $participantId,
            ],
            [
                'point' => $validated['point'],
            ]
        );

        return back();
    }
}

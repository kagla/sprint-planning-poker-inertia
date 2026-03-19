<?php

namespace App\Http\Controllers;

use App\Models\Participant;
use App\Models\Room;
use App\Models\Story;
use Illuminate\Http\Request;

class StoryController extends Controller
{
    public function store(Request $request, string $code)
    {
        $room = Room::where('code', $code)->firstOrFail();
        $this->authorizeHost($request, $room);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
        ]);

        $maxOrder = $room->stories()->max('order') ?? 0;

        Story::create([
            'room_id' => $room->id,
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'status' => 'pending',
            'order' => $maxOrder + 1,
        ]);

        return back();
    }

    public function update(Request $request, Story $story)
    {
        $this->authorizeHost($request, $story->room);

        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'status' => 'sometimes|in:pending,voting,revealed',
        ]);

        // voting으로 전환 시 기존 voting 스토리를 pending으로 되돌리기
        if (isset($validated['status']) && $validated['status'] === 'voting') {
            $story->room->stories()
                ->where('status', 'voting')
                ->where('id', '!=', $story->id)
                ->update(['status' => 'pending']);
        }

        $story->update($validated);

        return back();
    }

    public function reveal(Request $request, Story $story)
    {
        $this->authorizeHost($request, $story->room);

        if ($story->status !== 'voting') {
            return back()->withErrors(['story' => '투표 진행 중인 스토리만 공개할 수 있습니다.']);
        }

        $story->update(['status' => 'revealed']);

        $votes = $story->votes()->with('participant')->get();

        $numericPoints = $votes
            ->map(fn ($v) => (float) $v->point)
            ->filter(fn ($p) => is_numeric($votes->firstWhere('point', (string) $p)?->point))
            ->values();

        // 실제로는 숫자만 필터
        $numericPoints = $votes
            ->filter(fn ($v) => is_numeric($v->point))
            ->map(fn ($v) => (float) $v->point)
            ->values();

        $stats = null;
        if ($numericPoints->isNotEmpty()) {
            $sorted = $numericPoints->sort()->values();
            $count = $sorted->count();
            $mid = intdiv($count, 2);

            $median = $count % 2 === 0
                ? ($sorted[$mid - 1] + $sorted[$mid]) / 2
                : $sorted[$mid];

            // 최빈값
            $frequency = $numericPoints->countBy()->sortDesc();
            $maxFreq = $frequency->first();
            $modes = $frequency->filter(fn ($f) => $f === $maxFreq)->keys()->all();

            $stats = [
                'average' => round($numericPoints->avg(), 1),
                'median' => round($median, 1),
                'modes' => $modes,
                'min' => $numericPoints->min(),
                'max' => $numericPoints->max(),
                'total_votes' => $votes->count(),
                'numeric_votes' => $numericPoints->count(),
            ];
        }

        return back()->with('voteStats', $stats);
    }

    public function reset(Request $request, Story $story)
    {
        $this->authorizeHost($request, $story->room);

        // 투표 초기화 & 상태를 voting으로
        $story->votes()->delete();
        $story->update(['status' => 'voting']);

        return back();
    }

    public function destroy(Request $request, Story $story)
    {
        $this->authorizeHost($request, $story->room);

        $story->delete();

        return back();
    }

    private function authorizeHost(Request $request, Room $room): void
    {
        $participantId = $request->session()->get("participant_{$room->code}");
        $participant = $participantId ? Participant::find($participantId) : null;

        if (! $participant || ! $participant->is_host) {
            abort(403, '방장만 이 작업을 수행할 수 있습니다.');
        }
    }
}

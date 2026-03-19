import { Head, useForm, router } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import ResultCard from '@/Components/ResultCard';
import { useToast } from '@/Components/Toast';
import usePolling from '@/hooks/usePolling';
import useDarkMode from '@/hooks/useDarkMode';

const CARDS = ['1', '2', '3', '5', '8', '13', '21', '?', '\u2615'];

/* ─── Participant Badge ─── */
function ParticipantBadge({ participant, currentStory, isRevealed }) {
    const initials = participant.nickname.slice(0, 2);
    const vote = currentStory?.votes?.find((v) => v.participant_id === participant.id);
    const hasVoted = !!vote;

    return (
        <div className="flex flex-col items-center gap-1.5">
            <div
                className={`relative w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold shadow-md transition-all ${
                    participant.is_host
                        ? 'bg-amber-100 text-amber-700 ring-2 ring-amber-400 dark:bg-amber-900/30 dark:text-amber-300'
                        : 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-300 dark:bg-indigo-900/30 dark:text-indigo-300'
                }`}
            >
                {initials}
                {hasVoted && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center shadow-sm">
                        {isRevealed ? (
                            <span className="text-[10px] text-white font-bold">{vote.point}</span>
                        ) : (
                            <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="3" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                            </svg>
                        )}
                    </span>
                )}
            </div>
            <span className="text-xs text-gray-600 dark:text-gray-400 truncate max-w-[72px]">
                {participant.nickname}
            </span>
        </div>
    );
}

/* ─── Story Add Modal ─── */
function StoryAddModal({ show, onClose, roomCode, onSuccess }) {
    const form = useForm({ title: '', description: '' });

    const handleSubmit = (e) => {
        e.preventDefault();
        form.post(route('stories.store', roomCode), {
            onSuccess: () => {
                form.reset();
                onClose();
                onSuccess?.();
            },
        });
    };

    if (!show) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">스토리 추가</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">제목</label>
                        <input
                            type="text"
                            value={form.data.title}
                            onChange={(e) => form.setData('title', e.target.value)}
                            placeholder="사용자 로그인 기능 구현"
                            autoFocus
                            className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                        />
                        {form.errors.title && <p className="mt-1 text-sm text-red-600">{form.errors.title}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">설명 (선택)</label>
                        <textarea
                            value={form.data.description}
                            onChange={(e) => form.setData('description', e.target.value)}
                            rows={3}
                            placeholder="상세 설명을 입력하세요..."
                            className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                        />
                    </div>
                    <div className="flex gap-3">
                        <button type="button" onClick={onClose} className="flex-1 py-2.5 px-4 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                            취소
                        </button>
                        <button type="submit" disabled={form.processing} className="flex-1 py-2.5 px-4 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors inline-flex items-center justify-center gap-2">
                            {form.processing && <Spinner />}
                            추가
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

/* ─── Spinner ─── */
function Spinner({ className = 'w-4 h-4' }) {
    return (
        <svg className={`animate-spin ${className}`} fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
    );
}

/* ─── Dark Mode Toggle ─── */
function DarkModeToggle({ dark, setDark }) {
    return (
        <button
            onClick={() => setDark(!dark)}
            className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            title={dark ? '라이트 모드' : '다크 모드'}
        >
            {dark ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" />
                </svg>
            ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z" />
                </svg>
            )}
        </button>
    );
}

/* ─── Copy Code Button ─── */
function CopyCodeButton({ code, toast }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        const url = `${window.location.origin}/rooms/${code}`;
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            toast?.('초대 링크가 복사되었습니다', 'success');
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // 폴백: 코드만 복사
            await navigator.clipboard.writeText(code);
            setCopied(true);
            toast?.('방 코드가 복사되었습니다', 'success');
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1 text-xs font-mono bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 pl-2 pr-1.5 py-0.5 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors group"
            title="초대 링크 복사"
        >
            {code}
            {copied ? (
                <svg className="w-3.5 h-3.5 text-emerald-500" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                </svg>
            ) : (
                <svg className="w-3.5 h-3.5 opacity-40 group-hover:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9.75a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184" />
                </svg>
            )}
        </button>
    );
}

/* ─── Story List Item ─── */
function StoryListItem({ story, isHost, onStart, onDelete, isCurrent = false }) {
    const [loading, setLoading] = useState(false);

    const avgDisplay = (() => {
        if (story.status !== 'revealed' || !story.votes?.length) return null;
        const nums = story.votes.map((v) => parseFloat(v.point)).filter((n) => !isNaN(n));
        if (nums.length === 0) return null;
        return (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(1);
    })();

    return (
        <li
            className={`flex items-center justify-between p-2.5 rounded-xl transition-colors ${
                isCurrent
                    ? 'bg-indigo-50 dark:bg-indigo-900/20 ring-1 ring-indigo-200 dark:ring-indigo-800'
                    : story.status === 'revealed'
                      ? 'bg-gray-50 dark:bg-gray-700/50'
                      : 'bg-gray-50 dark:bg-gray-700/30 hover:bg-gray-100 dark:hover:bg-gray-700/50'
            }`}
        >
            <div className="flex items-center gap-2.5 min-w-0">
                <span className={`shrink-0 w-2 h-2 rounded-full ${
                    story.status === 'voting'
                        ? 'bg-indigo-500 animate-pulse'
                        : story.status === 'revealed'
                          ? 'bg-emerald-500'
                          : 'bg-gray-300 dark:bg-gray-600'
                }`} />
                <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {story.title}
                    </p>
                    <div className="flex items-center gap-1.5">
                        <span className={`text-[11px] ${
                            story.status === 'voting'
                                ? 'text-indigo-600 dark:text-indigo-400'
                                : story.status === 'revealed'
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-gray-400'
                        }`}>
                            {story.status === 'pending' && '대기'}
                            {story.status === 'voting' && '투표 중'}
                            {story.status === 'revealed' && '완료'}
                        </span>
                        {avgDisplay && (
                            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-1.5 py-0.5 rounded">
                                {avgDisplay}pt
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {isHost && (
                <div className="flex items-center gap-0.5 shrink-0 ml-2">
                    {story.status === 'pending' && (
                        <button
                            onClick={() => { setLoading(true); onStart(story.id); }}
                            disabled={loading}
                            className="p-1 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 rounded-md transition-colors disabled:opacity-50"
                            title="투표 시작"
                        >
                            {loading ? <Spinner className="w-3.5 h-3.5" /> : (
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z" />
                                </svg>
                            )}
                        </button>
                    )}
                    <button
                        onClick={() => onDelete(story.id)}
                        className="p-1 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-md transition-colors"
                        title="삭제"
                    >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                        </svg>
                    </button>
                </div>
            )}
        </li>
    );
}

/* ─── Main Page Component ─── */
export default function Show({ room, participants, stories, currentStory, myVote, currentParticipant, voteStats }) {
    const [showAddStory, setShowAddStory] = useState(false);
    const [revealLoading, setRevealLoading] = useState(false);
    const [resetLoading, setResetLoading] = useState(false);
    const [dark, setDark] = useDarkMode();
    const toast = useToast();
    const prevVoteCountRef = useRef(null);

    // 5초마다 폴링
    usePolling(5000);

    const isHost = currentParticipant?.is_host ?? false;
    const isVoting = currentStory?.status === 'voting';
    const isRevealed = currentStory?.status === 'revealed';
    const selectedCard = myVote?.point ?? null;

    const voteCount = currentStory?.votes?.length ?? 0;
    const totalParticipants = participants.length;

    const pendingStories = stories.filter((s) => s.status === 'pending');
    const revealedStories = stories.filter((s) => s.status === 'revealed');

    // 전원 투표 완료 감지
    useEffect(() => {
        if (prevVoteCountRef.current !== null && isVoting) {
            if (voteCount === totalParticipants && totalParticipants > 0 && prevVoteCountRef.current < totalParticipants) {
                toast?.('모든 참가자가 투표를 완료했습니다!', 'success');
            }
        }
        prevVoteCountRef.current = voteCount;
    }, [voteCount, totalParticipants, isVoting]);

    const handleVote = (point) => {
        if (!currentStory || !currentParticipant || isRevealed) return;
        router.post(route('votes.store', currentStory.id), { point }, {
            preserveScroll: true,
            onSuccess: () => toast?.('투표가 제출되었습니다', 'success'),
        });
    };

    const handleReveal = () => {
        if (!currentStory) return;
        setRevealLoading(true);
        router.post(route('stories.reveal', currentStory.id), {}, {
            preserveScroll: true,
            onSuccess: () => { toast?.('투표 결과가 공개되었습니다', 'info'); setRevealLoading(false); },
            onError: () => setRevealLoading(false),
        });
    };

    const handleReset = () => {
        if (!currentStory) return;
        setResetLoading(true);
        router.post(route('stories.reset', currentStory.id), {}, {
            preserveScroll: true,
            onSuccess: () => { toast?.('재투표가 시작되었습니다', 'info'); setResetLoading(false); },
            onError: () => setResetLoading(false),
        });
    };

    const handleStartVoting = (storyId) => {
        router.patch(route('stories.update', storyId), { status: 'voting' }, {
            preserveScroll: true,
            onSuccess: () => toast?.('투표가 시작되었습니다', 'info'),
        });
    };

    const handleDeleteStory = (storyId) => {
        router.delete(route('stories.destroy', storyId), {
            preserveScroll: true,
            onSuccess: () => toast?.('스토리가 삭제되었습니다', 'warning'),
        });
    };

    return (
        <>
            <Head title={room.name} />

            <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-300">
                {/* Header */}
                <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
                    <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
                        <div>
                            <h1 className="text-lg font-bold text-gray-900 dark:text-white">{room.name}</h1>
                            <div className="flex items-center gap-2 mt-0.5">
                                <CopyCodeButton code={room.code} toast={toast} />
                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                                    room.status === 'active'
                                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                                        : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                                }`}>
                                    {room.status === 'active' ? '진행 중' : '종료'}
                                </span>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-500 dark:text-gray-400 hidden sm:block">
                                {participants.length}명 참가 중
                            </span>
                            <DarkModeToggle dark={dark} setDark={setDark} />
                        </div>
                    </div>
                </header>

                <div className="max-w-6xl mx-auto px-4 py-6">
                    <div className="flex flex-col lg:flex-row gap-6">
                        {/* Main Content */}
                        <div className="flex-1 space-y-6 min-w-0">
                            {/* Participants */}
                            <section className="bg-white dark:bg-gray-800 rounded-2xl shadow-md ring-1 ring-gray-900/5 dark:ring-white/10 p-5">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">참가자</h2>
                                    {currentStory && isVoting && (
                                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                                            voteCount === totalParticipants
                                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                                                : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
                                        }`}>
                                            {voteCount}/{totalParticipants} 투표 완료
                                        </span>
                                    )}
                                </div>
                                <div className="flex flex-wrap gap-4">
                                    {participants.map((p) => (
                                        <ParticipantBadge
                                            key={p.id}
                                            participant={p}
                                            currentStory={currentStory}
                                            isRevealed={isRevealed}
                                        />
                                    ))}
                                </div>
                            </section>

                            {/* Current Story & Voting */}
                            <section className="bg-white dark:bg-gray-800 rounded-2xl shadow-md ring-1 ring-gray-900/5 dark:ring-white/10 p-5">
                                <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">
                                    {isVoting ? '투표 진행 중' : isRevealed ? '투표 결과' : '대기 중'}
                                </h2>

                                {currentStory ? (
                                    <div className="space-y-5">
                                        {/* Story Info */}
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                                {currentStory.title}
                                            </h3>
                                            {currentStory.description && (
                                                <p className="mt-2 text-gray-600 dark:text-gray-400">
                                                    {currentStory.description}
                                                </p>
                                            )}
                                        </div>

                                        {/* Voting Cards */}
                                        {isVoting && (
                                            <div>
                                                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                                                    {selectedCard
                                                        ? `선택한 포인트: ${selectedCard} (다른 카드를 선택하면 변경됩니다)`
                                                        : '카드를 선택하여 투표하세요'
                                                    }
                                                </p>
                                                <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-3">
                                                    {CARDS.map((card) => (
                                                        <button
                                                            key={card}
                                                            onClick={() => handleVote(card)}
                                                            className={`aspect-[3/4] rounded-xl text-2xl font-bold shadow-md transition-all duration-200 border-2 cursor-pointer ${
                                                                selectedCard === card
                                                                    ? 'bg-indigo-600 text-white border-indigo-600 scale-105 shadow-indigo-200 dark:shadow-indigo-900/50 ring-4 ring-indigo-200 dark:ring-indigo-800'
                                                                    : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 border-gray-200 dark:border-gray-600 hover:border-indigo-400 hover:shadow-lg hover:-translate-y-1 active:scale-95'
                                                            }`}
                                                        >
                                                            {card}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Vote Progress Bar */}
                                        {isVoting && (
                                            <div>
                                                <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-1.5">
                                                    <span>투표 현황</span>
                                                    <span>{voteCount}/{totalParticipants}</span>
                                                </div>
                                                <div className="w-full h-2.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                                    <div
                                                        className={`h-full rounded-full transition-all duration-700 ease-out ${
                                                            voteCount === totalParticipants ? 'bg-emerald-500' : 'bg-indigo-500'
                                                        }`}
                                                        style={{ width: `${totalParticipants > 0 ? (voteCount / totalParticipants) * 100 : 0}%` }}
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        {/* Host Controls - Reveal */}
                                        {isHost && isVoting && (
                                            <div className="flex justify-center pt-2">
                                                <button
                                                    onClick={handleReveal}
                                                    disabled={revealLoading}
                                                    className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all inline-flex items-center gap-2"
                                                >
                                                    {revealLoading && <Spinner />}
                                                    결과 공개 ({voteCount}/{totalParticipants})
                                                </button>
                                            </div>
                                        )}

                                        {/* Results */}
                                        {isRevealed && currentStory.votes?.length > 0 && (
                                            <ResultCard
                                                votes={currentStory.votes}
                                                participants={participants}
                                                stats={voteStats}
                                            />
                                        )}

                                        {isRevealed && currentStory.votes?.length === 0 && (
                                            <p className="text-gray-400 dark:text-gray-500 text-center py-4">
                                                투표가 없습니다.
                                            </p>
                                        )}

                                        {/* Host Controls - Reset / Next */}
                                        {isHost && isRevealed && (
                                            <div className="flex justify-center gap-3 pt-2">
                                                <button
                                                    onClick={handleReset}
                                                    disabled={resetLoading}
                                                    className="px-5 py-2.5 bg-gray-500 hover:bg-gray-600 disabled:opacity-60 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all inline-flex items-center gap-2"
                                                >
                                                    {resetLoading && <Spinner />}
                                                    재투표
                                                </button>
                                                {pendingStories.length > 0 && (
                                                    <button
                                                        onClick={() => handleStartVoting(pendingStories[0].id)}
                                                        className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all"
                                                    >
                                                        다음 스토리
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="text-center py-12">
                                        <svg className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" fill="none" viewBox="0 0 24 24" strokeWidth="1" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
                                        </svg>
                                        <p className="text-gray-400 dark:text-gray-500">
                                            아직 투표 중인 스토리가 없습니다.
                                        </p>
                                        {isHost && (
                                            <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                                                스토리를 추가하고 투표를 시작하세요.
                                            </p>
                                        )}
                                    </div>
                                )}
                            </section>

                            {/* History - Completed Stories Summary */}
                            {revealedStories.length > 0 && (
                                <section className="bg-white dark:bg-gray-800 rounded-2xl shadow-md ring-1 ring-gray-900/5 dark:ring-white/10 p-5">
                                    <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">
                                        완료된 스토리 히스토리
                                    </h2>
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-sm">
                                            <thead>
                                                <tr className="border-b border-gray-200 dark:border-gray-700">
                                                    <th className="text-left py-2 pr-4 font-medium text-gray-500 dark:text-gray-400">#</th>
                                                    <th className="text-left py-2 pr-4 font-medium text-gray-500 dark:text-gray-400">스토리</th>
                                                    <th className="text-center py-2 px-2 font-medium text-gray-500 dark:text-gray-400">투표 수</th>
                                                    <th className="text-center py-2 px-2 font-medium text-gray-500 dark:text-gray-400">평균</th>
                                                    <th className="text-center py-2 px-2 font-medium text-gray-500 dark:text-gray-400">중앙값</th>
                                                    <th className="text-center py-2 pl-2 font-medium text-gray-500 dark:text-gray-400">범위</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {revealedStories.map((story, idx) => {
                                                    const nums = (story.votes ?? []).map((v) => parseFloat(v.point)).filter((n) => !isNaN(n));
                                                    const avg = nums.length ? (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(1) : '-';
                                                    const sorted = [...nums].sort((a, b) => a - b);
                                                    const mid = Math.floor(sorted.length / 2);
                                                    const median = sorted.length === 0 ? '-' : sorted.length % 2 === 0 ? ((sorted[mid - 1] + sorted[mid]) / 2).toFixed(1) : sorted[mid];
                                                    const range = nums.length ? `${Math.min(...nums)}-${Math.max(...nums)}` : '-';

                                                    return (
                                                        <tr key={story.id} className="border-b border-gray-100 dark:border-gray-700/50 last:border-0">
                                                            <td className="py-2.5 pr-4 text-gray-400 dark:text-gray-500">{idx + 1}</td>
                                                            <td className="py-2.5 pr-4 font-medium text-gray-900 dark:text-white truncate max-w-[200px]">{story.title}</td>
                                                            <td className="py-2.5 px-2 text-center text-gray-600 dark:text-gray-400">{(story.votes ?? []).length}</td>
                                                            <td className="py-2.5 px-2 text-center font-semibold text-indigo-600 dark:text-indigo-400">{avg}</td>
                                                            <td className="py-2.5 px-2 text-center text-gray-600 dark:text-gray-400">{median}</td>
                                                            <td className="py-2.5 pl-2 text-center text-gray-600 dark:text-gray-400">{range}</td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                            {revealedStories.length > 1 && (() => {
                                                const allNums = revealedStories.flatMap((s) => (s.votes ?? []).map((v) => parseFloat(v.point)).filter((n) => !isNaN(n)));
                                                const totalAvg = allNums.length ? (allNums.reduce((a, b) => a + b, 0) / revealedStories.length).toFixed(1) : '-';
                                                return (
                                                    <tfoot>
                                                        <tr className="border-t-2 border-gray-200 dark:border-gray-600">
                                                            <td colSpan={3} className="py-2.5 pr-4 font-semibold text-gray-700 dark:text-gray-300">합계 포인트</td>
                                                            <td className="py-2.5 px-2 text-center font-bold text-indigo-600 dark:text-indigo-400">{totalAvg}</td>
                                                            <td colSpan={2}></td>
                                                        </tr>
                                                    </tfoot>
                                                );
                                            })()}
                                        </table>
                                    </div>
                                </section>
                            )}
                        </div>

                        {/* Sidebar - Story List */}
                        <aside className="w-full lg:w-80 shrink-0">
                            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md ring-1 ring-gray-900/5 dark:ring-white/10 p-5 lg:sticky lg:top-20">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        스토리 ({stories.length})
                                    </h2>
                                    {isHost && (
                                        <button
                                            onClick={() => setShowAddStory(true)}
                                            className="p-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-sm transition-colors"
                                            title="스토리 추가"
                                        >
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                                            </svg>
                                        </button>
                                    )}
                                </div>

                                {stories.length === 0 ? (
                                    <p className="text-gray-400 dark:text-gray-500 text-center py-6 text-sm">
                                        등록된 스토리가 없습니다.
                                    </p>
                                ) : (
                                    <div className="space-y-4 max-h-[calc(100vh-8rem)] overflow-y-auto">
                                        {/* Voting */}
                                        {currentStory && isVoting && (
                                            <div>
                                                <p className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-2">투표 중</p>
                                                <StoryListItem
                                                    story={currentStory}
                                                    isHost={isHost}
                                                    onStart={handleStartVoting}
                                                    onDelete={handleDeleteStory}
                                                    isCurrent
                                                />
                                            </div>
                                        )}

                                        {/* Pending */}
                                        {pendingStories.length > 0 && (
                                            <div>
                                                <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2">대기 ({pendingStories.length})</p>
                                                <ul className="space-y-1.5">
                                                    {pendingStories.map((story) => (
                                                        <StoryListItem
                                                            key={story.id}
                                                            story={story}
                                                            isHost={isHost}
                                                            onStart={handleStartVoting}
                                                            onDelete={handleDeleteStory}
                                                        />
                                                    ))}
                                                </ul>
                                            </div>
                                        )}

                                        {/* Revealed */}
                                        {revealedStories.length > 0 && (
                                            <div>
                                                <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest mb-2">완료 ({revealedStories.length})</p>
                                                <ul className="space-y-1.5">
                                                    {revealedStories.map((story) => (
                                                        <StoryListItem
                                                            key={story.id}
                                                            story={story}
                                                            isHost={isHost}
                                                            onStart={handleStartVoting}
                                                            onDelete={handleDeleteStory}
                                                        />
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </aside>
                    </div>
                </div>
            </div>

            <StoryAddModal
                show={showAddStory}
                onClose={() => setShowAddStory(false)}
                roomCode={room.code}
                onSuccess={() => toast?.('스토리가 추가되었습니다', 'success')}
            />
        </>
    );
}

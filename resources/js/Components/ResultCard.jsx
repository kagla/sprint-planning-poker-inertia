import { useMemo } from 'react';

function StatBox({ label, value, color }) {
    const colors = {
        indigo: 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400',
        emerald: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400',
        amber: 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400',
        rose: 'bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400',
    };

    return (
        <div className={`rounded-xl p-3 text-center ${colors[color]}`}>
            <p className="text-xs font-medium">{label}</p>
            <p className="text-2xl font-bold mt-0.5">{value}</p>
        </div>
    );
}

export default function ResultCard({ votes, participants, stats }) {
    const computed = useMemo(() => {
        const numericVotes = votes
            .filter((v) => !isNaN(parseFloat(v.point)) && isFinite(v.point))
            .map((v) => parseFloat(v.point));

        if (numericVotes.length === 0) {
            return { avg: null, median: null, modes: [], min: null, max: null, pointCounts: {}, numericVotes };
        }

        const sorted = [...numericVotes].sort((a, b) => a - b);
        const mid = Math.floor(sorted.length / 2);
        const median = sorted.length % 2 === 0
            ? (sorted[mid - 1] + sorted[mid]) / 2
            : sorted[mid];

        const avg = numericVotes.reduce((a, b) => a + b, 0) / numericVotes.length;

        // 분포 (전체 투표 포함 - ?, 커피 등)
        const pointCounts = {};
        votes.forEach((v) => {
            pointCounts[v.point] = (pointCounts[v.point] || 0) + 1;
        });

        // 최빈값
        const maxFreq = Math.max(...Object.values(pointCounts));
        const modes = Object.entries(pointCounts)
            .filter(([, count]) => count === maxFreq)
            .map(([point]) => point);

        return {
            avg: avg.toFixed(1),
            median: median % 1 === 0 ? median : median.toFixed(1),
            modes,
            min: Math.min(...numericVotes),
            max: Math.max(...numericVotes),
            pointCounts,
            numericVotes,
        };
    }, [votes]);

    // 서버에서 온 stats가 있으면 우선 사용
    const displayStats = stats ?? computed;
    const avg = stats?.average ?? computed.avg;
    const median = stats?.median ?? computed.median;
    const modes = stats?.modes ?? computed.modes;
    const min = stats?.min ?? computed.min;
    const max = stats?.max ?? computed.max;

    const hasNumeric = avg !== null;

    return (
        <div className="space-y-4 animate-in fade-in duration-500">
            {/* Stats Grid */}
            {hasNumeric && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <StatBox label="평균" value={avg} color="indigo" />
                    <StatBox label="중앙값" value={median} color="emerald" />
                    <StatBox
                        label="최빈값"
                        value={modes.length <= 2 ? modes.join(', ') : `${modes[0]} 외 ${modes.length - 1}개`}
                        color="amber"
                    />
                    <StatBox label="범위" value={`${min} - ${max}`} color="rose" />
                </div>
            )}

            {/* Flipped Cards - Individual Votes */}
            <div className="p-4 bg-gray-50 dark:bg-gray-700/30 rounded-xl">
                <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-3">
                    개별 투표 ({votes.length}명)
                </h4>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                    {votes.map((vote) => {
                        const voter = participants.find((p) => p.id === vote.participant_id);
                        return (
                            <div
                                key={vote.id}
                                className="flex flex-col items-center gap-2"
                            >
                                <div className="w-14 h-20 rounded-lg bg-white dark:bg-gray-700 border-2 border-indigo-200 dark:border-indigo-700 shadow-md flex items-center justify-center transition-all hover:scale-105">
                                    <span className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
                                        {vote.point}
                                    </span>
                                </div>
                                <span className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[72px] text-center">
                                    {voter?.nickname ?? '???'}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Distribution Bar Chart */}
            {Object.keys(computed.pointCounts).length > 0 && (
                <div className="p-4 bg-gray-50 dark:bg-gray-700/30 rounded-xl">
                    <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-3">분포</h4>
                    <div className="flex items-end gap-2 h-24">
                        {Object.entries(computed.pointCounts)
                            .sort(([a], [b]) => {
                                const na = parseFloat(a);
                                const nb = parseFloat(b);
                                if (isNaN(na) && isNaN(nb)) return a.localeCompare(b);
                                if (isNaN(na)) return 1;
                                if (isNaN(nb)) return -1;
                                return na - nb;
                            })
                            .map(([point, count]) => {
                                const maxCount = Math.max(...Object.values(computed.pointCounts));
                                const height = (count / maxCount) * 100;
                                const isMode = modes.includes(point) || modes.includes(parseFloat(point));
                                return (
                                    <div key={point} className="flex flex-col items-center gap-1 flex-1 min-w-0">
                                        <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{count}</span>
                                        <div
                                            className={`w-full rounded-t-md transition-all duration-700 ease-out ${
                                                isMode
                                                    ? 'bg-indigo-500 dark:bg-indigo-400'
                                                    : 'bg-indigo-300 dark:bg-indigo-600'
                                            }`}
                                            style={{ height: `${height}%`, minHeight: '4px' }}
                                        />
                                        <span className={`text-xs font-medium truncate w-full text-center ${
                                            isMode
                                                ? 'text-indigo-600 dark:text-indigo-400 font-bold'
                                                : 'text-gray-500 dark:text-gray-400'
                                        }`}>
                                            {point}
                                        </span>
                                    </div>
                                );
                            })}
                    </div>
                </div>
            )}

            {/* Consensus indicator */}
            {hasNumeric && computed.numericVotes.length > 1 && (() => {
                const spread = max - min;
                let level, color, text;
                if (spread === 0) {
                    level = 'perfect';
                    color = 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 ring-emerald-200 dark:ring-emerald-800';
                    text = '만장일치! 모든 참가자가 동일한 포인트를 선택했습니다.';
                } else if (spread <= 2) {
                    level = 'good';
                    color = 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 ring-blue-200 dark:ring-blue-800';
                    text = '합의에 가깝습니다. 포인트 차이가 적습니다.';
                } else if (spread <= 5) {
                    level = 'moderate';
                    color = 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 ring-amber-200 dark:ring-amber-800';
                    text = '의견이 다소 갈리고 있습니다. 논의가 필요할 수 있습니다.';
                } else {
                    level = 'divergent';
                    color = 'bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 ring-rose-200 dark:ring-rose-800';
                    text = '의견이 크게 갈리고 있습니다. 재투표를 권장합니다.';
                }

                return (
                    <div className={`p-3 rounded-xl ring-1 text-sm font-medium ${color}`}>
                        {text}
                    </div>
                );
            })()}
        </div>
    );
}

import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { useToast } from '@/Components/Toast';
import useDarkMode from '@/hooks/useDarkMode';

export default function Home() {
    const [activeTab, setActiveTab] = useState('create');
    const [dark, setDark] = useDarkMode();
    const toast = useToast();

    const createForm = useForm({
        name: '',
        nickname: '',
    });

    const joinForm = useForm({
        code: '',
        nickname: '',
    });

    const handleCreate = (e) => {
        e.preventDefault();
        createForm.post(route('rooms.store'));
    };

    const handleJoin = (e) => {
        e.preventDefault();
        joinForm.post(route('rooms.join', joinForm.data.code), {
            onError: () => toast?.('방에 참가할 수 없습니다. 코드와 닉네임을 확인하세요.', 'error'),
        });
    };

    return (
        <>
            <Head title="Sprint Planning Poker" />

            <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-4 transition-colors duration-300">
                {/* Dark Mode Toggle - top right */}
                <button
                    onClick={() => setDark(!dark)}
                    className="fixed top-4 right-4 p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-white/60 dark:hover:bg-gray-700/60 transition-colors backdrop-blur-sm"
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

                <div className="w-full max-w-md">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl mb-4 shadow-lg">
                            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
                            </svg>
                        </div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                            Planning Poker
                        </h1>
                        <p className="mt-2 text-gray-500 dark:text-gray-400">
                            팀과 함께 스프린트 플래닝을 시작하세요
                        </p>
                    </div>

                    {/* Card */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl ring-1 ring-gray-900/5 dark:ring-white/10 overflow-hidden">
                        {/* Tabs */}
                        <div className="flex border-b border-gray-200 dark:border-gray-700">
                            <button
                                onClick={() => setActiveTab('create')}
                                className={`flex-1 py-4 text-sm font-semibold transition-colors ${
                                    activeTab === 'create'
                                        ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400'
                                        : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                                }`}
                            >
                                방 만들기
                            </button>
                            <button
                                onClick={() => setActiveTab('join')}
                                className={`flex-1 py-4 text-sm font-semibold transition-colors ${
                                    activeTab === 'join'
                                        ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400'
                                        : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                                }`}
                            >
                                참가하기
                            </button>
                        </div>

                        <div className="p-6">
                            {/* Create Room Form */}
                            {activeTab === 'create' && (
                                <form onSubmit={handleCreate} className="space-y-4">
                                    <div>
                                        <label htmlFor="create-name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            방 이름
                                        </label>
                                        <input
                                            id="create-name"
                                            type="text"
                                            placeholder="Sprint 24 Planning"
                                            value={createForm.data.name}
                                            onChange={(e) => createForm.setData('name', e.target.value)}
                                            className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        />
                                        {createForm.errors.name && (
                                            <p className="mt-1 text-sm text-red-600">{createForm.errors.name}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label htmlFor="create-nickname" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            닉네임
                                        </label>
                                        <input
                                            id="create-nickname"
                                            type="text"
                                            placeholder="홍길동"
                                            value={createForm.data.nickname}
                                            onChange={(e) => createForm.setData('nickname', e.target.value)}
                                            className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        />
                                        {createForm.errors.nickname && (
                                            <p className="mt-1 text-sm text-red-600">{createForm.errors.nickname}</p>
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={createForm.processing}
                                        className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-200 inline-flex items-center justify-center gap-2"
                                    >
                                        {createForm.processing && (
                                            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                            </svg>
                                        )}
                                        {createForm.processing ? '생성 중...' : '방 만들기'}
                                    </button>
                                </form>
                            )}

                            {/* Join Room Form */}
                            {activeTab === 'join' && (
                                <form onSubmit={handleJoin} className="space-y-4">
                                    <div>
                                        <label htmlFor="join-code" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            방 코드
                                        </label>
                                        <input
                                            id="join-code"
                                            type="text"
                                            placeholder="ABC123"
                                            maxLength={6}
                                            value={joinForm.data.code}
                                            onChange={(e) => joinForm.setData('code', e.target.value.toUpperCase())}
                                            className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-center text-lg tracking-[0.3em] font-mono uppercase"
                                        />
                                        {joinForm.errors.code && (
                                            <p className="mt-1 text-sm text-red-600">{joinForm.errors.code}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label htmlFor="join-nickname" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            닉네임
                                        </label>
                                        <input
                                            id="join-nickname"
                                            type="text"
                                            placeholder="홍길동"
                                            value={joinForm.data.nickname}
                                            onChange={(e) => joinForm.setData('nickname', e.target.value)}
                                            className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        />
                                        {joinForm.errors.nickname && (
                                            <p className="mt-1 text-sm text-red-600">{joinForm.errors.nickname}</p>
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={joinForm.processing}
                                        className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-200 inline-flex items-center justify-center gap-2"
                                    >
                                        {joinForm.processing && (
                                            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                            </svg>
                                        )}
                                        {joinForm.processing ? '참가 중...' : '참가하기'}
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

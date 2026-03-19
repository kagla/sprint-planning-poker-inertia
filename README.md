# Sprint Planning Poker

개발팀이 "이 작업 얼마나 걸릴까?"를 **카드 게임처럼** 추정하는 웹 애플리케이션입니다.

## 이게 뭔가요?

**스프린트 플래닝 포커**는 애자일 팀에서 작업 난이도를 추정하는 기법입니다.

일반 회의에서 "이거 얼마나 걸려요?"라고 물으면, 선임이 "3일"이라고 하는 순간 다들 "저도 3일이요"라고 합니다. 플래닝 포커는 **동시에 카드를 내서** 이런 편향을 막습니다.

### 진행 흐름

```
1. 방장이 방을 만들고 6자리 코드를 팀원에게 공유
2. 팀원들이 코드로 입장
3. 방장이 스토리(작업)를 등록 — "로그인 기능 구현", "결제 API 연동" 등
4. 다같이 투표 — 각자 난이도를 카드로 선택 (서로 볼 수 없음)
   → 1, 2, 3, 5, 8, 13, 21 (피보나치) + ?(모르겠음) + ☕(쉬고싶음)
5. 결과 공개 — 모든 카드가 동시에 뒤집힘
   → 만장일치면 바로 다음 스토리로
   → 의견이 갈리면 토론 후 재투표
```

## 기술 스택

- **Backend:** Laravel 13.x, SQLite
- **Frontend:** React 19, Inertia.js v2, Tailwind CSS
- **빌드:** Vite 8

## 요구 사항

- PHP 8.2+
- Composer
- Node.js 18+
- npm

## 설치

```bash
git clone <repository-url>
cd sprint-planning-poker-inertia

# PHP 의존성 설치
composer install

# 환경 설정
cp .env.example .env
php artisan key:generate

# 데이터베이스 생성 및 마이그레이션
touch database/database.sqlite
php artisan migrate

# JS 의존성 설치 및 빌드
npm install --legacy-peer-deps
npm run build
```

## 실행

```bash
# 개발 서버 (터미널 2개 필요)
php artisan serve          # http://localhost:8000
npm run dev                # Vite HMR

# 또는 프로덕션 빌드 후 단일 서버
npm run build
php artisan serve
```

## 사용법

### 1. 방 만들기

홈 화면(`/`)에서 **방 만들기** 탭 선택 → 방 이름과 닉네임 입력 → 방이 생성되고 자동으로 입장합니다. 생성자가 방장이 됩니다.

### 2. 팀원 초대

방 페이지 헤더의 **방 코드를 클릭**하면 초대 링크(`http://localhost:8000/rooms/{CODE}`)가 클립보드에 복사됩니다. 팀원에게 공유하세요.

### 3. 방 참가

홈 화면에서 **참가하기** 탭 선택 → 6자리 방 코드와 닉네임 입력 → 방에 입장합니다. 또는 초대 링크로 직접 접속할 수도 있습니다.

### 4. 스토리 관리 (방장)

- 사이드바의 **+** 버튼으로 스토리 추가 (제목, 설명)
- 스토리 옆 **▶** 버튼으로 투표 시작
- **휴지통** 버튼으로 스토리 삭제

### 5. 투표

투표가 시작되면 피보나치 카드(`1, 2, 3, 5, 8, 13, 21, ?, ☕`)가 표시됩니다. 카드를 클릭하여 투표하세요. 다른 카드를 선택하면 투표가 변경됩니다.

- 각 참가자 아바타에 투표 완료 여부가 표시됩니다
- 프로그레스 바로 전체 투표 현황을 확인할 수 있습니다
- 모든 참가자가 투표 완료 시 알림이 표시됩니다

### 6. 결과 공개 (방장)

**결과 공개** 버튼을 누르면 모든 투표 카드가 공개됩니다.

결과 화면에서 확인할 수 있는 정보:
- 평균, 중앙값, 최빈값, 범위
- 개별 투표 카드
- 분포 막대 차트
- 합의 수준 표시 (만장일치 / 합의 근접 / 의견 분산 / 재투표 권장)

### 7. 재투표 / 다음 스토리 (방장)

- **재투표** - 기존 투표를 초기화하고 같은 스토리로 다시 투표
- **다음 스토리** - 대기 중인 다음 스토리로 자동 전환

### 8. 히스토리

완료된 스토리들은 메인 화면 하단 테이블에 요약 표시됩니다 (투표 수, 평균, 중앙값, 범위).

## 기능 목록

| 기능 | 설명 |
|---|---|
| 방 생성/참가 | 6자리 랜덤 코드, 닉네임 중복 체크 |
| 스토리 CRUD | 추가, 상태 변경, 삭제 (방장 전용) |
| 투표 | 피보나치 카드, 중복 투표 시 업데이트 |
| 결과 공개 | 통계(평균/중앙값/최빈값), 분포 차트, 합의 지표 |
| 재투표 | 투표 초기화 후 재시작 |
| 실시간 업데이트 | 5초 폴링으로 참가자/투표 자동 갱신 |
| 초대 링크 복사 | 방 코드 클릭 시 클립보드 복사 |
| 다크 모드 | 토글 버튼, localStorage 저장 |
| 토스트 알림 | 투표/공개/추가/삭제 등 액션별 알림 |
| 히스토리 | 완료된 스토리 요약 테이블 |

## 프로젝트 구조

```
app/
├── Http/Controllers/
│   ├── RoomController.php      # 방 생성, 입장, 조회
│   ├── StoryController.php     # 스토리 CRUD, 결과 공개, 재투표
│   └── VoteController.php      # 투표 저장 (updateOrCreate)
├── Models/
│   ├── Room.php                # hasMany: participants, stories
│   ├── Participant.php         # belongsTo: room / hasMany: votes
│   ├── Story.php               # belongsTo: room / hasMany: votes
│   └── Vote.php                # belongsTo: story, participant

resources/js/
├── Components/
│   ├── ResultCard.jsx          # 투표 결과 카드 (통계, 차트, 합의 지표)
│   └── Toast.jsx               # 토스트 알림 시스템
├── hooks/
│   ├── useDarkMode.js          # 다크 모드 토글
│   └── usePolling.js           # Inertia partial reload 폴링
├── Pages/
│   ├── Home.jsx                # 홈 (방 생성/참가)
│   └── Room/
│       └── Show.jsx            # 방 페이지 (투표, 결과, 스토리 관리)

routes/
└── web.php                     # 라우트 10개
```

## 라우트

```
GET    /                        홈 페이지
POST   /rooms                   방 생성
GET    /rooms/{code}            방 조회
POST   /rooms/{code}/join       방 참가
POST   /rooms/{code}/stories    스토리 추가
PATCH  /stories/{story}         스토리 수정
DELETE /stories/{story}         스토리 삭제
POST   /stories/{story}/reveal  결과 공개
POST   /stories/{story}/reset   재투표
POST   /stories/{story}/vote    투표
```

## 라이선스

MIT

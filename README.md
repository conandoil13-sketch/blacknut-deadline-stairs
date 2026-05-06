# blacknut-deadline-stairs

모바일 우선 밈 웹게임 "블랙넛의 납기런"입니다.

## 실행 방법

1. 이 폴더에서 정적 서버를 실행합니다.
2. 브라우저에서 `index.html` 또는 로컬 서버 주소를 엽니다.

예시:

```bash
python3 -m http.server 8001
```

그다음 브라우저에서 `http://localhost:8001` 로 접속합니다.

## 파일 설명

- `index.html`: 게임 마크업과 오버레이 구조
- `styles/style.css`: 전체 레이아웃, 캐릭터, 납기일, 텍스트 연출 스타일
- `src/main.js`: 게임 초기화와 모듈 연결
- `src/game.js`: 게임 상태, 판정, 점수, 루프 관리
- `src/player.js`: 플레이어 DOM과 상태 애니메이션
- `src/stairs.js`: 무한 계단 생성과 이동 처리
- `src/deadline.js`: 납기일 상승 바 로직
- `src/input.js`: 키보드/터치 입력 처리
- `src/ui.js`: HUD와 오버레이 표시
- `src/effects.js`: 화면 흔들림, 점멸, 플로팅 텍스트 효과
- `assets/images/`: 게임에 사용하는 이미지 파일

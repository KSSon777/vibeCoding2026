# DemoBoard

Next.js(App Router) + TypeScript + shadcn/ui 게시판입니다.
데이터는 Neon(PostgreSQL)에 저장합니다. (Node 24에서 확인)

## 실행

`.env` 파일에 접속 문자열을 넣습니다. 이 파일은 git에 올라가지 않습니다.

```
DATABASE_URL="postgresql://사용자:비밀번호@호스트/DB이름?sslmode=require"
```

```bash
npm install
npm run db:init   # 처음 한 번: 테이블 생성
npm run dev
```

http://localhost:3000 에 접속해 회원가입 후 사용합니다.

## 기능

- 회원가입 / 로그인 / 로그아웃 (아이디, 비밀번호)
- 게시글 목록, 검색, 페이지 이동
- 게시글 작성, 조회, 수정, 삭제 (수정·삭제는 작성자만)
- 댓글 작성, 삭제 (삭제는 작성자만)

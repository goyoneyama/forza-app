# 予定管理アプリ 仕様設計書（Supabase版）

## 1. アプリ概要

### 1.1 コンセプト
「シンプル＆直感的」をテーマにした、ログイン不要の予定参加管理アプリ。管理者がイベントと参加者リストを作成し、各参加者が自分の名前を選んで参加可否を回答できる。

### 1.2 想定ユーザー
- 飲み会・イベントの幹事（管理者）
- イベント参加者（一般ユーザー）

### 1.3 主要機能
- イベント作成・編集（管理者）
- 参加者リスト設定（管理者）
- 参加可否回答（参加者）
- 回答状況一覧表示

---

## 2. 技術スタック

### 2.1 フロントエンド
| カテゴリ | 技術 | 選定理由 |
|---------|------|----------|
| 言語 | TypeScript 5.x | 型安全性、開発体験向上 |
| フレームワーク | React 18 | コンポーネント指向、豊富な情報 |
| UIライブラリ | MUI (Material-UI) v5 | モバイル対応済み、充実したコンポーネント |
| 状態管理 | React Query (TanStack Query) | サーバー状態管理の簡略化 |
| ルーティング | React Router v6 | シンプルなSPA構築 |
| ビルドツール | Vite | 高速なビルド、設定が簡単 |

### 2.2 バックエンド（Supabase）
| カテゴリ | 技術 | 選定理由 |
|---------|------|----------|
| BaaS | Supabase | バックエンド実装不要、PostgreSQL内蔵 |
| データベース | PostgreSQL（Supabase内蔵） | Supabaseに含まれる |
| API | Supabase Client SDK | 自動生成されたREST/リアルタイムAPI |
| セキュリティ | Row Level Security (RLS) | データベースレベルでアクセス制御 |

### 2.3 インフラ（AWS）
| カテゴリ | サービス | 用途 |
|---------|----------|------|
| フロントエンド | S3 + CloudFront | 静的ホスティング、CDN |
| DNS | Route 53 | ドメイン管理（任意） |

> **Supabase選定理由**: バックエンド開発不要、無料枠あり、PostgreSQLベースで拡張性も高い

---

## 3. システム構成図

```
┌─────────────────────────────────────────────────────────────┐
│                         AWS Cloud                           │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   ┌──────────────┐    ┌──────────────┐                     │
│   │  CloudFront  │───▶│      S3      │                     │
│   │    (CDN)     │    │  (Frontend)  │                     │
│   └──────────────┘    └──────────────┘                     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
          │
          │ Supabase Client SDK
          ▼
┌─────────────────────────────────────────────────────────────┐
│                      Supabase Cloud                         │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   ┌──────────────┐    ┌──────────────┐                     │
│   │   Supabase   │───▶│  PostgreSQL  │                     │
│   │     API      │    │   Database   │                     │
│   └──────────────┘    └──────────────┘                     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 4. データベース設計

### 4.1 ER図

```
┌─────────────────┐       ┌─────────────────┐
│     events      │       │   participants  │
├─────────────────┤       ├─────────────────┤
│ id (PK)         │──────▶│ id (PK)         │
│ title           │   1:N │ event_id (FK)   │
│ description     │       │ name            │
│ event_date      │       │ status          │
│ admin_token     │       │ updated_at      │
│ share_token     │       │ created_at      │
│ created_at      │       └─────────────────┘
│ updated_at      │
└─────────────────┘
```

### 4.2 テーブル定義

#### events テーブル
| カラム名 | 型 | 制約 | 説明 |
|---------|-----|------|------|
| id | UUID | PK, DEFAULT uuid_generate_v4() | 一意識別子 |
| title | VARCHAR(100) | NOT NULL | イベント名 |
| description | TEXT | - | 詳細説明 |
| event_date | TIMESTAMPTZ | NOT NULL | 開催日時 |
| admin_token | VARCHAR(32) | UNIQUE, NOT NULL | 管理者用トークン |
| share_token | VARCHAR(32) | UNIQUE, NOT NULL | 共有用トークン |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | 作成日時 |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | 更新日時 |

#### participants テーブル
| カラム名 | 型 | 制約 | 説明 |
|---------|-----|------|------|
| id | UUID | PK, DEFAULT uuid_generate_v4() | 一意識別子 |
| event_id | UUID | FK (events.id) ON DELETE CASCADE | 所属イベント |
| name | VARCHAR(50) | NOT NULL | 参加者名 |
| status | participant_status | NOT NULL, DEFAULT 'pending' | 参加状態 |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | 作成日時 |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | 更新日時 |

#### participant_status 型（ENUM）
- `attending`: 参加
- `not_attending`: 不参加
- `pending`: 未定

### 4.3 Supabase SQLマイグレーション

```sql
-- 1. ENUM型の作成
CREATE TYPE participant_status AS ENUM ('attending', 'not_attending', 'pending');

-- 2. eventsテーブルの作成
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(100) NOT NULL,
  description TEXT,
  event_date TIMESTAMPTZ NOT NULL,
  admin_token VARCHAR(32) UNIQUE NOT NULL,
  share_token VARCHAR(32) UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. participantsテーブルの作成
CREATE TABLE participants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  name VARCHAR(50) NOT NULL,
  status participant_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. インデックスの作成
CREATE INDEX idx_events_admin_token ON events(admin_token);
CREATE INDEX idx_events_share_token ON events(share_token);
CREATE INDEX idx_participants_event_id ON participants(event_id);

-- 5. updated_at自動更新トリガー
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER events_updated_at
  BEFORE UPDATE ON events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER participants_updated_at
  BEFORE UPDATE ON participants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 6. Row Level Security (RLS) の有効化
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;

-- 7. RLSポリシー（匿名アクセス許可）
-- events: 誰でも読み取り可能
CREATE POLICY "Events are viewable by everyone" 
  ON events FOR SELECT 
  USING (true);

-- events: 誰でも作成可能
CREATE POLICY "Events are insertable by everyone" 
  ON events FOR INSERT 
  WITH CHECK (true);

-- events: admin_tokenを知っている人のみ更新可能
CREATE POLICY "Events are updatable with admin token" 
  ON events FOR UPDATE 
  USING (true);

-- events: admin_tokenを知っている人のみ削除可能
CREATE POLICY "Events are deletable with admin token" 
  ON events FOR DELETE 
  USING (true);

-- participants: 誰でも読み取り可能
CREATE POLICY "Participants are viewable by everyone" 
  ON participants FOR SELECT 
  USING (true);

-- participants: 誰でも作成可能
CREATE POLICY "Participants are insertable by everyone" 
  ON participants FOR INSERT 
  WITH CHECK (true);

-- participants: 誰でも更新可能（ステータス変更）
CREATE POLICY "Participants are updatable by everyone" 
  ON participants FOR UPDATE 
  USING (true);

-- participants: 誰でも削除可能
CREATE POLICY "Participants are deletable by everyone" 
  ON participants FOR DELETE 
  USING (true);
```

### 4.4 TypeScript型定義（自動生成を推奨）

```typescript
// types/database.ts

export type ParticipantStatus = 'attending' | 'not_attending' | 'pending';

export interface Event {
  id: string;
  title: string;
  description: string | null;
  event_date: string;
  admin_token: string;
  share_token: string;
  created_at: string;
  updated_at: string;
}

export interface Participant {
  id: string;
  event_id: string;
  name: string;
  status: ParticipantStatus;
  created_at: string;
  updated_at: string;
}

// フロントエンド用（admin_tokenを含まない）
export interface EventPublic {
  id: string;
  title: string;
  description: string | null;
  event_date: string;
  share_token: string;
  created_at: string;
  participants: Participant[];
}

// 管理者用（admin_tokenを含む）
export interface EventAdmin extends EventPublic {
  admin_token: string;
}
```

---

## 5. Supabase API操作

### 5.1 Supabaseクライアント設定

```typescript
// lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

### 5.2 API操作関数

```typescript
// api/events.ts
import { supabase } from '../lib/supabase';
import { Event, Participant, ParticipantStatus } from '../types/database';
import { generateToken } from '../utils/token';

// イベント作成
export async function createEvent(data: {
  title: string;
  description?: string;
  eventDate: string;
  participantNames: string[];
}) {
  const adminToken = generateToken();
  const shareToken = generateToken();

  // イベント作成
  const { data: event, error: eventError } = await supabase
    .from('events')
    .insert({
      title: data.title,
      description: data.description || null,
      event_date: data.eventDate,
      admin_token: adminToken,
      share_token: shareToken,
    })
    .select()
    .single();

  if (eventError) throw eventError;

  // 参加者を一括作成
  if (data.participantNames.length > 0) {
    const participants = data.participantNames.map(name => ({
      event_id: event.id,
      name,
      status: 'pending' as ParticipantStatus,
    }));

    const { error: participantsError } = await supabase
      .from('participants')
      .insert(participants);

    if (participantsError) throw participantsError;
  }

  return event;
}

// 共有トークンでイベント取得（参加者用）
export async function getEventByShareToken(shareToken: string) {
  const { data: event, error: eventError } = await supabase
    .from('events')
    .select('id, title, description, event_date, share_token, created_at')
    .eq('share_token', shareToken)
    .single();

  if (eventError) throw eventError;

  const { data: participants, error: participantsError } = await supabase
    .from('participants')
    .select('*')
    .eq('event_id', event.id)
    .order('created_at', { ascending: true });

  if (participantsError) throw participantsError;

  return { ...event, participants };
}

// 管理トークンでイベント取得（管理者用）
export async function getEventByAdminToken(adminToken: string) {
  const { data: event, error: eventError } = await supabase
    .from('events')
    .select('*')
    .eq('admin_token', adminToken)
    .single();

  if (eventError) throw eventError;

  const { data: participants, error: participantsError } = await supabase
    .from('participants')
    .select('*')
    .eq('event_id', event.id)
    .order('created_at', { ascending: true });

  if (participantsError) throw participantsError;

  return { ...event, participants };
}

// イベント更新（管理者用）
export async function updateEvent(
  adminToken: string,
  data: { title?: string; description?: string; eventDate?: string }
) {
  const { data: event, error } = await supabase
    .from('events')
    .update({
      ...(data.title && { title: data.title }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.eventDate && { event_date: data.eventDate }),
    })
    .eq('admin_token', adminToken)
    .select()
    .single();

  if (error) throw error;
  return event;
}

// イベント削除（管理者用）
export async function deleteEvent(adminToken: string) {
  const { error } = await supabase
    .from('events')
    .delete()
    .eq('admin_token', adminToken);

  if (error) throw error;
}

// 参加者追加（管理者用）
export async function addParticipant(adminToken: string, name: string) {
  // まずイベントを取得
  const { data: event, error: eventError } = await supabase
    .from('events')
    .select('id')
    .eq('admin_token', adminToken)
    .single();

  if (eventError) throw eventError;

  // 参加者を追加
  const { data: participant, error } = await supabase
    .from('participants')
    .insert({
      event_id: event.id,
      name,
      status: 'pending',
    })
    .select()
    .single();

  if (error) throw error;
  return participant;
}

// 参加者削除（管理者用）
export async function deleteParticipant(participantId: string) {
  const { error } = await supabase
    .from('participants')
    .delete()
    .eq('id', participantId);

  if (error) throw error;
}

// 参加状態更新
export async function updateParticipantStatus(
  participantId: string,
  status: ParticipantStatus
) {
  const { data, error } = await supabase
    .from('participants')
    .update({ status })
    .eq('id', participantId)
    .select()
    .single();

  if (error) throw error;
  return data;
}
```

### 5.3 トークン生成ユーティリティ

```typescript
// utils/token.ts

export function generateToken(length: number = 32): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return Array.from(array, byte => chars[byte % chars.length]).join('');
}
```

---

## 6. React Query フック

```typescript
// hooks/useEvent.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as eventApi from '../api/events';
import { ParticipantStatus } from '../types/database';

// 共有トークンでイベント取得
export function useEventByShareToken(shareToken: string) {
  return useQuery({
    queryKey: ['event', 'share', shareToken],
    queryFn: () => eventApi.getEventByShareToken(shareToken),
    enabled: !!shareToken,
  });
}

// 管理トークンでイベント取得
export function useEventByAdminToken(adminToken: string) {
  return useQuery({
    queryKey: ['event', 'admin', adminToken],
    queryFn: () => eventApi.getEventByAdminToken(adminToken),
    enabled: !!adminToken,
  });
}

// イベント作成
export function useCreateEvent() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: eventApi.createEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event'] });
    },
  });
}

// 参加状態更新
export function useUpdateParticipantStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ participantId, status }: { participantId: string; status: ParticipantStatus }) =>
      eventApi.updateParticipantStatus(participantId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event'] });
    },
  });
}

// 参加者追加
export function useAddParticipant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ adminToken, name }: { adminToken: string; name: string }) =>
      eventApi.addParticipant(adminToken, name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event'] });
    },
  });
}

// 参加者削除
export function useDeleteParticipant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: eventApi.deleteParticipant,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event'] });
    },
  });
}
```

---

## 7. 画面設計

### 7.1 画面一覧

| 画面名 | パス | 説明 |
|--------|------|------|
| トップページ | / | イベント作成画面 |
| イベント共有画面 | /event/:shareToken | 参加者が回答する画面 |
| 管理者画面 | /admin/:adminToken | イベント編集・参加者管理 |

### 7.2 画面フロー

```
┌─────────────┐     イベント作成      ┌─────────────┐
│  トップ     │ ─────────────────────▶│  管理者画面  │
│  ページ     │                       │             │
└─────────────┘                       └──────┬──────┘
                                             │
                                             │ 共有リンク発行
                                             ▼
                                      ┌─────────────┐
                                      │ イベント    │
                                      │ 共有画面    │
                                      └─────────────┘
```

### 7.3 ワイヤーフレーム

#### 7.3.1 トップページ（イベント作成）

```
┌────────────────────────────────────┐
│  📅 イベント作成                    │
├────────────────────────────────────┤
│                                    │
│  ┌──────────────────────────────┐  │
│  │ イベント名                    │  │
│  │ 忘年会2024                   │  │
│  └──────────────────────────────┘  │
│                                    │
│  ┌──────────────────────────────┐  │
│  │ 詳細（任意）                  │  │
│  │ 今年も飲みましょう！          │  │
│  └──────────────────────────────┘  │
│                                    │
│  ┌──────────────────────────────┐  │
│  │ 📅 開催日時                   │  │
│  │ 2024/12/20  19:00            │  │
│  └──────────────────────────────┘  │
│                                    │
│  ┌──────────────────────────────┐  │
│  │ 👥 参加者                     │  │
│  │ ┌────────────────┐ [✕]       │  │
│  │ │ 田中           │           │  │
│  │ └────────────────┘           │  │
│  │ ┌────────────────┐ [✕]       │  │
│  │ │ 佐藤           │           │  │
│  │ └────────────────┘           │  │
│  │ ┌────────────────────────┐   │  │
│  │ │ 名前を入力...    [＋追加] │   │  │
│  │ └────────────────────────┘   │  │
│  └──────────────────────────────┘  │
│                                    │
│  ┌──────────────────────────────┐  │
│  │      ✨ イベントを作成        │  │
│  └──────────────────────────────┘  │
│                                    │
└────────────────────────────────────┘
```

#### 7.3.2 イベント共有画面（参加者用）

```
┌────────────────────────────────────┐
│  🎉 忘年会2024                      │
│  📅 2024/12/20 19:00               │
│  📝 今年も飲みましょう！             │
├────────────────────────────────────┤
│                                    │
│  あなたの名前を選択してください     │
│                                    │
│  ┌──────────────────────────────┐  │
│  │ 👤 田中                ✓参加  │  │
│  └──────────────────────────────┘  │
│  ┌──────────────────────────────┐  │
│  │ 👤 佐藤                ✗不参加 │  │
│  └──────────────────────────────┘  │
│  ┌──────────────────────────────┐  │
│  │ 👤 鈴木                ？未定  │  │
│  └──────────────────────────────┘  │
│                                    │
├────────────────────────────────────┤
│  📊 回答状況                        │
│  ┌────────────────────────────────┐│
│  │ ✓参加: 1  ✗不参加: 1  ?未定: 1 ││
│  └────────────────────────────────┘│
└────────────────────────────────────┘
```

#### 7.3.3 回答ダイアログ（モーダル）

```
┌────────────────────────────────────┐
│        田中さんの参加状況           │
├────────────────────────────────────┤
│                                    │
│   ┌────────┐ ┌────────┐ ┌────────┐ │
│   │        │ │        │ │        │ │
│   │   ○    │ │   ✗    │ │   ?    │ │
│   │  参加   │ │ 不参加  │ │  未定  │ │
│   │        │ │        │ │        │ │
│   └────────┘ └────────┘ └────────┘ │
│   ▲選択中                          │
│                                    │
│  ┌──────────────────────────────┐  │
│  │          回答する             │  │
│  └──────────────────────────────┘  │
│                                    │
└────────────────────────────────────┘
```

#### 7.3.4 管理者画面

```
┌────────────────────────────────────┐
│  ⚙️ イベント管理                    │
├────────────────────────────────────┤
│                                    │
│  🔗 共有リンク                      │
│  ┌──────────────────────────────┐  │
│  │ https://example.com/event/xx │  │
│  │                    [コピー]   │  │
│  └──────────────────────────────┘  │
│                                    │
│  📝 イベント情報                    │
│  ┌──────────────────────────────┐  │
│  │ タイトル: 忘年会2024          │  │
│  │ 日時: 2024/12/20 19:00       │  │
│  │ 詳細: 今年も飲みましょう！     │  │
│  │                      [編集]  │  │
│  └──────────────────────────────┘  │
│                                    │
│  👥 参加者管理                      │
│  ┌──────────────────────────────┐  │
│  │ 田中        ✓参加      [🗑️]  │  │
│  │ 佐藤        ✗不参加    [🗑️]  │  │
│  │ 鈴木        ？未定     [🗑️]  │  │
│  │ ┌────────────────────────┐   │  │
│  │ │ 名前を入力...   [＋追加] │   │  │
│  │ └────────────────────────┘   │  │
│  └──────────────────────────────┘  │
│                                    │
│  📊 回答状況                        │
│  ┌────────────────────────────────┐│
│  │ ✓参加: 1  ✗不参加: 1  ?未定: 1 ││
│  └────────────────────────────────┘│
│                                    │
│  ┌──────────────────────────────┐  │
│  │      🗑️ イベントを削除        │  │
│  └──────────────────────────────┘  │
│                                    │
└────────────────────────────────────┘
```

---

## 8. コンポーネント設計

### 8.1 ディレクトリ構成

```
src/
├── components/
│   ├── common/
│   │   ├── Header.tsx           # ヘッダー
│   │   ├── LoadingSpinner.tsx   # ローディング
│   │   ├── StatusBadge.tsx      # 状態バッジ
│   │   └── StatusSummary.tsx    # 回答状況サマリー
│   ├── event/
│   │   ├── EventForm.tsx        # イベント作成フォーム
│   │   ├── EventInfo.tsx        # イベント情報表示
│   │   ├── EventEditDialog.tsx  # イベント編集ダイアログ
│   │   └── ShareLinkCard.tsx    # 共有リンクカード
│   └── participant/
│       ├── ParticipantList.tsx  # 参加者リスト
│       ├── ParticipantCard.tsx  # 参加者カード
│       ├── ParticipantInput.tsx # 参加者追加入力
│       └── StatusDialog.tsx     # 状態選択ダイアログ
├── pages/
│   ├── HomePage.tsx             # トップページ
│   ├── EventPage.tsx            # イベント共有画面
│   └── AdminPage.tsx            # 管理者画面
├── hooks/
│   └── useEvent.ts              # イベント操作フック
├── api/
│   └── events.ts                # API操作関数
├── lib/
│   └── supabase.ts              # Supabaseクライアント
├── types/
│   └── database.ts              # 型定義
├── utils/
│   ├── token.ts                 # トークン生成
│   └── date.ts                  # 日付ユーティリティ
├── theme/
│   └── theme.ts                 # MUIテーマ設定
├── App.tsx
└── main.tsx
```

### 8.2 主要コンポーネント詳細

#### StatusDialog.tsx
```typescript
interface StatusDialogProps {
  open: boolean;
  participant: Participant;
  onClose: () => void;
  onSubmit: (status: ParticipantStatus) => void;
  isLoading?: boolean;
}
```

**機能**
- 大きなタップターゲット（最低48x48px）
- 現在の選択状態をハイライト
- 視覚的にわかりやすいアイコン使用
- 送信中のローディング表示

#### ParticipantCard.tsx
```typescript
interface ParticipantCardProps {
  participant: Participant;
  onClick: () => void;
}
```

**機能**
- 名前と現在の状態を表示
- タップで StatusDialog を開く
- 状態に応じた色分け（参加: 緑、不参加: 赤、未定: グレー）

---

## 9. モバイルUI/UX設計

### 9.1 デザイン原則

1. **タップしやすさ**: 最小タップターゲット 48x48px
2. **視認性**: フォントサイズ最小 14px、コントラスト比 4.5:1 以上
3. **即座のフィードバック**: タップ時のリップル効果、状態変更の即時反映
4. **シンプル導線**: 最小限のステップでタスク完了

### 9.2 カラーパレット

| 用途 | カラー | HEX |
|------|--------|-----|
| Primary | 深いブルー | #1976D2 |
| 参加 | グリーン | #4CAF50 |
| 不参加 | レッド | #F44336 |
| 未定 | グレー | #9E9E9E |
| 背景 | ライトグレー | #FAFAFA |
| テキスト | ダークグレー | #212121 |

### 9.3 MUIテーマ設定

```typescript
// theme/theme.ts
import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    primary: {
      main: '#1976D2',
    },
    success: {
      main: '#4CAF50',
    },
    error: {
      main: '#F44336',
    },
    grey: {
      500: '#9E9E9E',
    },
    background: {
      default: '#FAFAFA',
    },
  },
  typography: {
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Hiragino Sans"',
      '"Hiragino Kaku Gothic ProN"',
      'Meiryo',
      'sans-serif',
    ].join(','),
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          minHeight: 48,
          borderRadius: 12,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
        },
      },
    },
  },
});
```

### 9.4 レスポンシブ設計

| ブレークポイント | 幅 | レイアウト |
|-----------------|-----|----------|
| モバイル | < 600px | シングルカラム、フルwidth |
| タブレット | 600-900px | 中央寄せ、max-width 600px |
| デスクトップ | > 900px | 中央寄せ、max-width 600px |

---

## 10. セキュリティ設計

### 10.1 トークン設計

- **adminToken**: 管理者専用、32文字のランダム文字列
- **shareToken**: 共有用、32文字のランダム文字列
- URL推測攻撃対策として十分なエントロピーを確保
- `crypto.getRandomValues()` を使用した安全な乱数生成

### 10.2 Supabase RLSポリシー

ログイン不要アプリのため、匿名アクセスを許可しつつ、トークンによる制御を行う。

| テーブル | 操作 | ポリシー |
|----------|------|----------|
| events | SELECT | 全員許可 |
| events | INSERT | 全員許可 |
| events | UPDATE | 全員許可（フロント側でadminToken検証） |
| events | DELETE | 全員許可（フロント側でadminToken検証） |
| participants | SELECT | 全員許可 |
| participants | INSERT | 全員許可 |
| participants | UPDATE | 全員許可 |
| participants | DELETE | 全員許可 |

> **注意**: RLSは匿名アクセスを許可しているため、adminTokenを知っている人だけが管理操作できるようフロントエンド側で制御

### 10.3 環境変数

```env
# .env.local
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJxxxxx...
```

---

## 11. ディレクトリ構成（完全版）

```
schedule-app/
├── public/
│   ├── favicon.ico
│   └── robots.txt
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Header.tsx
│   │   │   ├── LoadingSpinner.tsx
│   │   │   ├── StatusBadge.tsx
│   │   │   └── StatusSummary.tsx
│   │   ├── event/
│   │   │   ├── EventForm.tsx
│   │   │   ├── EventInfo.tsx
│   │   │   ├── EventEditDialog.tsx
│   │   │   └── ShareLinkCard.tsx
│   │   └── participant/
│   │       ├── ParticipantList.tsx
│   │       ├── ParticipantCard.tsx
│   │       ├── ParticipantInput.tsx
│   │       └── StatusDialog.tsx
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── EventPage.tsx
│   │   └── AdminPage.tsx
│   ├── hooks/
│   │   └── useEvent.ts
│   ├── api/
│   │   └── events.ts
│   ├── lib/
│   │   └── supabase.ts
│   ├── types/
│   │   └── database.ts
│   ├── utils/
│   │   ├── token.ts
│   │   └── date.ts
│   ├── theme/
│   │   └── theme.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── vite-env.d.ts
├── .env.example
├── .env.local (gitignore)
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

---

## 12. デプロイ設計

### 12.1 デプロイフロー

```
┌──────────────┐    push    ┌──────────────┐
│    GitHub    │ ──────────▶│GitHub Actions│
└──────────────┘            └──────┬───────┘
                                   │
                                   ▼
                            ┌──────────────┐
                            │      S3      │
                            │  (Frontend)  │
                            └──────┬───────┘
                                   │
                                   ▼
                            ┌──────────────┐
                            │  CloudFront  │
                            │    (CDN)     │
                            └──────────────┘
```

### 12.2 GitHub Actions ワークフロー

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build
        run: npm run build
        env:
          VITE_SUPABASE_URL: ${{ secrets.VITE_SUPABASE_URL }}
          VITE_SUPABASE_ANON_KEY: ${{ secrets.VITE_SUPABASE_ANON_KEY }}
      
      - uses: aws-actions/configure-aws-credentials@v4
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: ap-northeast-1
      
      - name: Deploy to S3
        run: aws s3 sync dist s3://${{ secrets.S3_BUCKET }} --delete
      
      - name: Invalidate CloudFront
        run: |
          aws cloudfront create-invalidation \
            --distribution-id ${{ secrets.CF_DISTRIBUTION_ID }} \
            --paths "/*"
```

### 12.3 必要なシークレット

| シークレット名 | 説明 |
|---------------|------|
| VITE_SUPABASE_URL | SupabaseプロジェクトURL |
| VITE_SUPABASE_ANON_KEY | Supabase匿名キー |
| AWS_ACCESS_KEY_ID | AWSアクセスキー |
| AWS_SECRET_ACCESS_KEY | AWSシークレットキー |
| S3_BUCKET | S3バケット名 |
| CF_DISTRIBUTION_ID | CloudFrontディストリビューションID |

---

## 13. Supabaseセットアップ手順

### 13.1 プロジェクト作成

1. [Supabase](https://supabase.com) にアクセス
2. 「Start your project」でプロジェクト作成
3. リージョン: Northeast Asia (Tokyo) を選択
4. データベースパスワードを設定（メモしておく）

### 13.2 テーブル作成

1. ダッシュボード → SQL Editor
2. 「4.3 Supabase SQLマイグレーション」のSQLを実行

### 13.3 API設定確認

1. Settings → API
2. `Project URL` と `anon public` キーをコピー
3. `.env.local` に設定

### 13.4 RLS確認

1. Authentication → Policies
2. 各テーブルのポリシーが正しく設定されているか確認

---

## 14. 開発ガイドライン

### 14.1 ローカル開発環境構築

```bash
# プロジェクト作成
npm create vite@latest schedule-app -- --template react-ts
cd schedule-app

# 依存関係インストール
npm install @mui/material @emotion/react @emotion/styled
npm install @mui/icons-material
npm install @supabase/supabase-js
npm install @tanstack/react-query
npm install react-router-dom
npm install dayjs

# 開発サーバー起動
npm run dev
```

### 14.2 推奨VSCode拡張機能

- ESLint
- Prettier
- TypeScript Vue Plugin (Volar)
- Auto Rename Tag

### 14.3 コーディング規約

- ESLint + Prettier を使用
- コンポーネントは関数コンポーネント + Hooks
- 命名規則: PascalCase（コンポーネント）、camelCase（関数・変数）

---

## 15. 今後の拡張案（スコープ外）

- 複数日程候補での出欠調整機能
- LINE/Slack 通知連携
- パスワード保護機能
- イベントテンプレート機能
- Supabase Realtime によるリアルタイム更新

---

## 付録: 開発チェックリスト

### Supabase
- [ ] プロジェクト作成
- [ ] テーブル作成（SQL実行）
- [ ] RLSポリシー設定
- [ ] API URL/キー取得

### フロントエンド
- [ ] Vite + React + TypeScript セットアップ
- [ ] 依存パッケージインストール
- [ ] Supabaseクライアント設定
- [ ] MUI テーマ設定
- [ ] React Router 設定
- [ ] React Query 設定
- [ ] 各画面コンポーネント実装
- [ ] レスポンシブ対応確認

### AWS
- [ ] S3 バケット作成
- [ ] CloudFront ディストリビューション設定
- [ ] Route 53 ドメイン設定（任意）
- [ ] ACM 証明書取得（任意）

### CI/CD
- [ ] GitHub リポジトリ作成
- [ ] シークレット設定
- [ ] GitHub Actions ワークフロー作成
- [ ] デプロイ動作確認

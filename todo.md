# TODO - Ứng dụng Chat (Đồ án nhóm)

## 1. Thông tin chung

- Đồ án nhóm, chia việc theo từng module chức năng, mỗi người làm một hoặc vài module.
- Khung ban đầu: thư mục `LapTrinhFE_CK` (giữ TypeScript làm chuẩn, không chuyển sang JavaScript).
- Nguồn API: file `chat_API.txt` (tài liệu thầy cung cấp).
- Endpoint thật: `wss://chat.longapp.io.vn/chat/chat` (WebSocket, không phải REST).
- Tech stack:
  - React 19 + TypeScript + Vite
  - Redux thuần (createStore + actions + reducers), không dùng Redux Toolkit
  - React Router DOM
  - Bootstrap 5 + lucide-react (đã cài sẵn)
- Ngôn ngữ giao diện: Tiếng Việt.

## 2. Quy ước chung (mọi module/feature phải tuân theo)

- Gửi lên server theo đúng envelope:
  ```json
  { "action": "onchat", "data": { "event": "TÊN_EVENT", "data": { ... } } }
  ```
- Nhận về:
  - Thành công: `{ "status": "success", "event": "TÊN_EVENT", "data": ... }`
  - Thất bại: `{ "status": "error", "event": "TÊN_EVENT", "mes": "nội dung lỗi" }`
  - Lưu ý: khi lỗi, thông báo nằm ở field `mes`, không phải `data`.
- Tên event, action, loại tin nhắn, loại hội thoại phải dùng hằng số chung, không hardcode chuỗi rải rác.
- Redux thuần: mỗi feature tự tạo `actionTypes` + `actions` + `reducer` riêng, gộp vào `rootReducer`.
- Không gọi WebSocket trực tiếp trong component. Mọi thao tác API đi qua thư mục `services/`.
- Component chỉ lo hiển thị, nhận dữ liệu từ Redux và gọi action/hàm service.
- Chỉ làm 14 thao tác API trong `chat_API.txt` (13 tên event; `SEND_CHAT` dùng chung cho cả room và people), không thêm event khác.

## 3. Tổng quan tiến độ theo module

Chú thích: **`[OK]`** = đã có, **`[X]`** = chưa có.

| # | Module | Gồm feature | Feature đã xong trọn vẹn |
|---|--------|-------------|--------------------------|
| 1 | Nền tảng chung | F0, F1, F2, F3 | F0 |
| 2 | Tài khoản | F4, F5, F6, F7 | F6, F7 |
| 3 | Hội thoại | F8, F16, F17 | F16 |
| 4 | Tin nhắn | F12, F13, F14, F15 | — |
| 5 | Phòng | F9, F10, F11 | — |
| 6 | Hoàn thiện | F18, F19 | — |

> Hiện **F0 (tầng WebSocket)**, **F6 (tự đăng nhập lại)**, **F7 (Đăng xuất)** và **F16 (Kiểm tra online)** đã hoàn thành trọn vẹn; các feature còn lại mới xong một phần.

---

## 4. Module 1 — Nền tảng chung (F0–F3)

Nền móng dùng chung cho mọi module khác, **làm trước**.

| Mã | Feature | Event API | Người phụ trách | Phụ thuộc | Ưu tiên |
|----|---------|-----------|-----------------|-----------|---------|
| F0 | Kết nối WebSocket + hằng số + types | (URL `wss://...`) | | - | Cao (làm trước) |
| F1 | Redux Store toàn cục | - | | F0 | Cao |
| F2 | Component dùng chung | - | | F0 | Cao |
| F3 | Layout và điều hướng | - | | F0 | Trung bình |

### F0 - Kết nối WebSocket + hằng số + types

Mục tiêu: nền móng dùng chung cho mọi feature.

- [OK] Tạo file `.env` với biến `VITE_WS_URL=wss://chat.longapp.io.vn/chat/chat`.
- [OK] Tạo `src/constants/socket.constants.ts`: hằng số `ACTION` (`onchat`), `SOCKET_EVENTS` (REGISTER, LOGIN, RE_LOGIN, LOGOUT, GET_USER_LIST, CREATE_ROOM, JOIN_ROOM, OUT_ROOM, GET_ROOM_CHAT_MES, GET_PEOPLE_CHAT_MES, SEND_CHAT, CHECK_USER_ONLINE, CHECK_USER_EXIST), `SOCKET_STATUS`.
- [OK] Tạo `src/constants/app.constants.ts`: bổ sung `MESSAGES_PER_PAGE = 50`, `ROOM_TYPE = 1`, `PEOPLE_TYPE = 0`, `SEND_CHAT_TYPE_ROOM = 'room'`, `SEND_CHAT_TYPE_PEOPLE = 'people'` — hiện chỉ `ROOM_TYPE` được dùng, các hằng còn lại chờ F12–F15.
- [OK] Viết lại `src/types/` cho khớp API thật (type REST cũ giữ tạm kèm `@deprecated`, sẽ xóa ở F18):
  - [OK] `socket.types.ts`: envelope request/response, `SocketResponse`, `SocketStatus`.
  - [OK] `auth.types.ts`: `RegisterPayload { user, pass }`, `LoginPayload { user, pass }`, `ReLoginPayload { user, code }`, `LoginResult { RE_LOGIN_CODE }`.
  - [OK] `conversation.types.ts`: `ConversationItem { name, type, actionTime }`.
  - [OK] `message.types.ts`: `ChatMessage { id, name, to, mes, createAt, type }`, `SendChatPayload { type, to, mes }`.
  - [OK] `room.types.ts`: `RoomInfo { name, user: RoomMember[], chatMess: ChatMessage[] }`, `RoomMember { id, name }`.
- [OK] Tạo `src/services/websocket.service.ts`:
  - [OK] Hàm `connectSocket()` mở kết nối tới `VITE_WS_URL`.
  - [OK] Hàm `sendSocket(event, data)` gửi envelope và trả về Promise.
  - [OK] Map response theo tên `event`: mỗi request đang chờ được resolve/reject đúng theo event nhận về.
  - [OK] Timeout cho mỗi request (15 giây) để không treo Promise. Lưu ý: response lỗi xác thực của server mang `event: "AUTH"` (khác tên event đã gửi) nên không khớp được request đang chờ → request đó chỉ kết thúc khi hết timeout.
  - [OK] Cơ chế lắng nghe cho tin nhắn đến bất kỳ lúc nào (broadcast `SEND_CHAT`), tách riêng khỏi response của request.
  - [OK] Tự động kết nối lại khi mất mạng, sau khi kết nối lại thì gọi `RE_LOGIN` bằng code đã lưu (do F6 đảm nhiệm) — `websocket.service.ts` tự hẹn kết nối lại sau 3 giây khi mất kết nối ngoài ý muốn (không áp dụng khi đăng xuất), phát sự kiện `onSocketOpen` mỗi khi socket mở.
  - [OK] Hàm đóng kết nối khi đăng xuất.
- [OK] Tạo `src/hooks/useSocket.ts` để component đăng ký lắng nghe tin nhắn đến — đã tạo nhưng chưa có nơi nào dùng (chờ F14/F15).
- [OK] Tạo sẵn cấu trúc thư mục: `src/services/`, `src/store/`, `src/hooks/`.

API dùng: tầng vận chuyển cho tất cả event.

Ghi chú: đã kiểm tra thực tế — ngoài event ta gửi lên, server còn tự trả về `{"event":"AUTH","status":"error","mes":"User not Login"}` khi kết nối chưa được xác thực. `AUTH` không có trong `chat_API.txt` nên **không xử lý**, tránh phát sinh ngoài danh sách 14 thao tác API.

### F1 - Redux Store toàn cục

Mục tiêu: dựng store Redux thuần và gom reducer của các feature.

- [OK] Tạo `src/store/store.ts` với `createStore` và `applyMiddleware` (nếu cần).
- [OK] Tạo `src/store/rootReducer.ts` dùng `combineReducers`.
- [X] Tạo `src/store/actionTypes.ts` chung cho các action type dùng chung — **chỉ tạo khi thực sự có action dùng chung, không tạo trước** (hiện chưa cần nên tạm bỏ).
- [OK] Đăng ký reducer của các feature: `auth`, `conversation`, `message`, `room` (`ui` tạm bỏ, cần sẽ tạo lại) — đã đăng ký trong `rootReducer` nhưng chưa nối vào UI, hiện không nơi nào dispatch/select (chỉ `presence` là dùng thật).
- [OK] Bọc `<Provider store={store}>` trong `src/main.tsx`.
- [OK] Tạo hook `useAppSelector` / `useAppDispatch` trong `src/hooks/`.

API dùng: không.

### F2 - Component dùng chung

Mục tiêu: các component tái sử dụng cho toàn app (nên làm sớm).

- [OK] Hoàn thiện `src/components/common/Avatar.tsx`: chữ cái đầu, kích thước, badge online — hiện chỉ `ContactItem` (danh bạ, sẽ xóa ở F18) dùng.
- [OK] Hoàn thiện `src/components/common/Button.tsx`: các biến thể primary/secondary/danger/outline-primary, có trạng thái loading — đã viết đủ, chưa nơi nào dùng.
- [OK] Hoàn thiện `src/components/common/Loading.tsx`: spinner, kích thước small/medium/large, chế độ toàn màn hình — đã viết đủ, chưa nơi nào dùng.
- [OK] Hoàn thiện `src/components/common/Modal.tsx`: modal dùng lại các lớp `.modal-*` sẵn có, đóng khi bấm nền hoặc nút X — đã viết đủ, chưa nơi nào dùng.
- [OK] Hoàn thiện `src/components/common/SearchInput.tsx`: ô tìm kiếm có icon, nhận `value`/`onChange`.
- [X] Thống nhất cách hiển thị thông báo lỗi (toast/cảnh báo).

API dùng: không.

### F3 - Layout và điều hướng

Mục tiêu: khung giao diện và menu điều hướng.

- [OK] Hoàn thiện `src/components/layout/Navigation.tsx`: thanh điều hướng chính.
- [OK] Hoàn thiện `src/components/layout/Sidebar.tsx`: cột danh sách hội thoại dạng drawer (đóng khi bấm nền/nút X) — mặc định đóng để không trùng panel hội thoại của `ChatPage`; mở bằng prop `isOpen`.
- [OK] Hoàn thiện `src/components/layout/Header.tsx`: tiêu đề, avatar, nút đăng xuất.
- [OK] Hoàn thiện `src/layouts/MainLayout.tsx` và `src/layouts/AuthLayout.tsx`.
- [OK] Rà soát `src/routes/AppRoutes.tsx`: bọc route chính trong `ProtectedRoute`.
- [OK] Tạo `src/routes/ProtectedRoute.tsx`: chưa đăng nhập thì chuyển về `/login`.
- [X] Responsive: hiển thị tốt trên màn hình nhỏ (ẩn/hiện danh sách hội thoại).

API dùng: không.

---

## 5. Module 2 — Tài khoản (F4–F7)

| Mã | Feature | Event API | Người phụ trách | Phụ thuộc | Ưu tiên |
|----|---------|-----------|-----------------|-----------|---------|
| F4 | Đăng ký | `REGISTER` | | F0, F1, F2 | Cao |
| F5 | Đăng nhập | `LOGIN` | | F0, F1, F2 | Cao |
| F6 | Tự đăng nhập lại khi reconnect | `RE_LOGIN` | | F5 | Cao |
| F7 | Đăng xuất | `LOGOUT` | | F5 | Cao |

### F4 - REGISTER (Đăng ký)

Mục tiêu: tạo tài khoản mới.

- Request: `{ user, pass }`. Tên người dùng chỉ gồm chữ cái, số, dấu gạch dưới.
- Success: `data = "Creating account successful"`. Error: `mes = "User already exists!"`.
- [OK] `src/services/authSevices.ts`: hàm gọi `REGISTER`.
- [X] `src/store/auth/`: actionTypes, actions, reducer (xử lý `register`).
- [OK] `src/pages/auth/RegisterPage.tsx`: form user/pass, validate tên `^[A-Za-z0-9_]+$`, hiển thị lỗi từ `mes`.
- [OK] Sau khi đăng ký thành công thì chuyển sang `/login` kèm thông báo.

API dùng: REGISTER.

### F5 - LOGIN (Đăng nhập)

Mục tiêu: đăng nhập và nhận mã phiên.

- Request: `{ user, pass }`.
- Success: `data = { RE_LOGIN_CODE }`. Error: `mes = "Login error, Wrong Username or Password"`.
- [OK] `src/services/authSevices.ts`: hàm gọi `LOGIN`, trả về `RE_LOGIN_CODE`.
- [X] `src/store/auth/`: state `user`, `reLoginCode`, `isAuthenticated`, `isLoading`, `error`.
- [OK] Lưu `RE_LOGIN_CODE` và `user` vào `localStorage`.
- [OK] `src/pages/auth/LoginPage.tsx`: form user/pass, hiển thị lỗi, điều hướng `/chat` khi thành công.

API dùng: LOGIN.

### F6 - RE_LOGIN (Tự đăng nhập lại khi reconnect)

Mục tiêu: giữ phiên khi tải lại trang hoặc mất mạng.

- Request: `{ user, code }`. Server giữ phiên trong 2 tiếng.
- Success: `data = { RE_LOGIN_CODE }` (mã mới cho lần kế tiếp). Error: `mes = "Re-Login error, session expired!"`.
- [OK] `src/services/authSevices.ts`: hàm gọi `RE_LOGIN` với `user` + `code` từ localStorage.
- [OK] Lưu lại `RE_LOGIN_CODE` mới sau mỗi lần thành công.
- [OK] Gọi `RE_LOGIN` tự động khi tải lại trang nếu còn code — `CheckLogin` trong `AppRoutes.tsx` gọi `ensureAuthenticated()` khi khởi động nếu có session.
- [OK] Hook vào quá trình reconnect ở F0: sau khi kết nối lại thì tự `RE_LOGIN` — `authSevices` đăng ký `onSocketOpen` để gọi lại `ensureAuthenticated()` (chỉ khi còn session).
- [OK] Session hết hạn thì xóa localStorage và chuyển về `/login` — `ensureAuthenticated` gọi `clearSession()` (xóa session + báo `onSessionExpired`), `CheckLogin` trong `AppRoutes.tsx` điều hướng về `/login`. Phân biệt 2 loại lỗi: server báo lỗi (`ServerError` — mã hết hạn) mới xóa session; lỗi mạng/timeout thì **giữ session** và chờ auto-reconnect để thử lại.

API dùng: RE_LOGIN.

### F7 - LOGOUT (Đăng xuất)

Mục tiêu: thoát tài khoản và giải phóng session.

- Request: `{ event: "LOGOUT" }` (không có data). Success: `data = "You are Logout!"`.
- [OK] `src/services/authSevices.ts`: hàm gọi `LOGOUT`.
- [OK] Xử lý LOGOUT: gọi API, xóa localStorage, đóng socket, chuyển về `/login`.
- [OK] Gắn nút đăng xuất ở Navigation/Header.

API dùng: LOGOUT.

---

## 6. Module 3 — Hội thoại (F8, F16, F17)

| Mã | Feature | Event API | Người phụ trách | Phụ thuộc | Ưu tiên |
|----|---------|-----------|-----------------|-----------|---------|
| F8 | Danh sách phòng + bạn chat 1-1 | `GET_USER_LIST` | | F5 | Cao |
| F16 | Kiểm tra online | `CHECK_USER_ONLINE` | | F8 | Trung bình |
| F17 | Kiểm tra tài khoản tồn tại | `CHECK_USER_EXIST` | | F8 | Trung bình |

### F8 - GET_USER_LIST (Danh sách phòng + bạn chat 1-1)

Mục tiêu: hiển thị danh sách hội thoại ở cột bên trái.

- Request: `{ event: "GET_USER_LIST" }` (không có data).
- Success: `data = [{ name, type, actionTime }]`, `type: 1` = phòng, `type: 0` = chat 1-1.
- [OK] `src/services/authSevices.ts`: hàm `getUserList` gọi `GET_USER_LIST`.
- [X] `src/store/conversation/`: state `conversations`, `activeConversationName`, `keyword`, `isLoading`.
- [OK] Hoàn thiện `src/components/chat/ConversationList.tsx`, `ConversationItem.tsx`.
- [OK] Hoàn thiện `src/components/common/SearchInput.tsx` để lọc theo tên.
- [OK] Phân biệt loại bằng `type`: 0 = chat 1-1, 1 = phòng (icon/nhãn khác nhau).
- [X] Sắp xếp theo `actionTime` giảm dần.
- [X] Đánh dấu hội thoại đang chọn, click thì điều hướng sang `/chat/:ten`.

API dùng: GET_USER_LIST.

### F16 - CHECK_USER_ONLINE (Kiểm tra online)

Mục tiêu: biết người dùng có đang online không.

- Request: `{ user }`. Success: `data = { status: true | false }`.
- [OK] `src/services/contactService.ts`: hàm gọi `CHECK_USER_ONLINE`.
- [OK] `src/store/presence/`: lưu trạng thái online theo tên người dùng.
- [OK] Hiển thị badge online/offline ở `ChatHeader` và `ConversationItem`.
- [OK] Gọi định kỳ (polling) cho các hội thoại 1-1 đang hiển thị — `useOnlineStatusPolling` chỉ kiểm tra **sau khi** `await ensureAuthenticated()` thành công, tránh gửi request khi kết nối chưa xác thực (gây `AUTH / User not Login`).

API dùng: CHECK_USER_ONLINE.

Ghi chú (đã sửa): tài liệu `chat_API.txt` ghi sai tên event (có prefix `CHAT_`). Probe trực tiếp server xác nhận event có prefix trả `ACTION_NOT_EXIT`; đúng phải là tên trần `CHECK_USER_ONLINE` / `CHECK_USER_EXIST`. Đã bỏ bảng alias `SOCKET_RESPONSE_EVENT_ALIASES` và trả `SOCKET_EVENTS` về tên trần; `contactService.ts` gọi thẳng qua WebSocket (bỏ fallback REST).

### F17 - CHECK_USER_EXIST (Kiểm tra tài khoản tồn tại)

Mục tiêu: kiểm tra tài khoản có tồn tại trước khi chat/thêm.

- Request: `{ user }`. Success: `data = { status: true | false }`.
- [OK] `src/services/contactService.ts`: hàm gọi `CHECK_USER_EXIST`.
- [X] Dùng khi tìm/bắt đầu chat 1-1: thông báo nếu tài khoản không tồn tại.
- [X] (Tùy chọn) Dùng trước khi `JOIN_ROOM`/bắt đầu chat với người lạ.

API dùng: CHECK_USER_EXIST.

---

## 7. Module 4 — Tin nhắn (F12–F15)

| Mã | Feature | Event API | Người phụ trách | Phụ thuộc | Ưu tiên |
|----|---------|-----------|-----------------|-----------|---------|
| F12 | Lịch sử tin nhắn phòng (50 tin/trang) | `GET_ROOM_CHAT_MES` | | F9, F10 | Cao |
| F13 | Lịch sử tin nhắn 1-1 (50 tin/trang) | `GET_PEOPLE_CHAT_MES` | | F8 | Cao |
| F14 | Gửi tin nhắn phòng + nhận broadcast | `SEND_CHAT` (`room`) | | F12 | Cao |
| F15 | Gửi tin nhắn 1-1 | `SEND_CHAT` (`people`) | | F13 | Cao |

### F12 - GET_ROOM_CHAT_MES (Lịch sử tin nhắn phòng)

Mục tiêu: hiển thị lịch sử + thành viên phòng, phân trang 50 tin/trang.

- Request: `{ name, page }`.
- Success: `data = { name, user: [{ id, name }], chatMess: [{ id, name, to, mes, createAt, type }] }`. Error: `mes = "Room not found or You not in room"`.
- [X] `src/services/message.service.ts`: hàm gọi `GET_ROOM_CHAT_MES`, lấy luôn danh sách thành viên.
- [X] `src/store/message/`: state `messagesByConversation`, `pageByConversation`, `isLoading`.
- [X] `src/store/room/`: cập nhật `members` từ `user` trả về.
- [X] `src/components/chat/MessageList.tsx`: cuộn, tự cuộn xuống cuối, nút "tải thêm" theo `page`.
- [X] Tăng `page` khi người dùng kéo lên đầu.

API dùng: GET_ROOM_CHAT_MES.

### F13 - GET_PEOPLE_CHAT_MES (Lịch sử tin nhắn 1-1)

Mục tiêu: hiển thị lịch sử chat 1-1, phân trang 50 tin/trang.

- Request: `{ name, page }`.
- Success: `data = [{ id, name, to, mes, createAt, type }]` (mảng tin nhắn).
- [X] `src/services/message.service.ts`: hàm gọi `GET_PEOPLE_CHAT_MES`.
- [X] `src/store/message/`: đẩy tin nhắn vào `messagesByConversation` theo tên người chat.
- [OK] `src/components/chat/MessageItem.tsx`: phân biệt tin của mình và của người khác, hiển thị thời gian.
- [X] Phân trang theo `page`, lấy thêm khi kéo lên đầu.

API dùng: GET_PEOPLE_CHAT_MES.

### F14 - SEND_CHAT (Room) + nhận broadcast

Mục tiêu: gửi tin vào phòng và nhận tin broadcast từ thành viên khác.

- Request: `{ type: "room", to: <tên phòng>, mes }`.
- Broadcast/nhận: `data = { name, to, mes, type: 1 }` (không có `id`). Error: `mes = "You are not in this room!"`.
- [X] `src/services/message.service.ts`: hàm `sendChat` cho `type: "room"`.
- [X] `src/hooks/useSocket.ts` + F0: lắng nghe broadcast `SEND_CHAT`, phân biệt tin của mình và tin đến.
- [X] `src/store/message/`: thêm tin nhắn vào đúng phòng, đẩy hội thoại lên đầu, cập nhật `actionTime`.
- [OK] `src/components/chat/MessageInput.tsx`: nhập và gửi (Enter để gửi).
- [OK] Tự cuộn xuống khi có tin mới ở phòng đang mở.

API dùng: SEND_CHAT (`type: "room"`).

### F15 - SEND_CHAT (People) - Gửi tin nhắn 1-1

Mục tiêu: gửi tin nhắn 1-1 cho người khác.

- Request: `{ type: "people", to: <tên người nhận>, mes }`.
- Nhận/forward: `data = { name, to, mes, type: 0 }`.
- [X] `src/services/message.service.ts`: hàm `sendChat` cho `type: "people"`.
- [X] `src/store/message/`: thêm tin vào đúng hội thoại 1-1.
- [X] Gửi thành công thì thêm tin vào khung chat ngay (optimistic).
- [X] Đẩy hội thoại lên đầu và cập nhật `actionTime`.

API dùng: SEND_CHAT (`type: "people"`).

---

## 8. Module 5 — Phòng (F9–F11)

| Mã | Feature | Event API | Người phụ trách | Phụ thuộc | Ưu tiên |
|----|---------|-----------|-----------------|-----------|---------|
| F9 | Tạo phòng | `CREATE_ROOM` | | F8 | Trung bình |
| F10 | Tham gia phòng | `JOIN_ROOM` | | F8 | Trung bình |
| F11 | Rời phòng (owner không rời được) | `OUT_ROOM` | | F9, F10 | Trung bình |

### F9 - CREATE_ROOM (Tạo phòng)

Mục tiêu: tạo phòng chat mới, người tạo là owner.

- Request: `{ name }`. Success: `data = RoomInfo { name, user, chatMess }`. Error: `mes = "Room Exist or Error"`.
- [X] `src/services/room.service.ts`: hàm gọi `CREATE_ROOM`.
- [X] `src/store/room/`: state `roomInfo`, `members`, `isLoading`, `error`.
- [OK] Modal tạo phòng mới (nhập tên phòng).
- [X] Sau khi tạo thành công thì tải lại danh sách hội thoại (F8).

API dùng: CREATE_ROOM.

### F10 - JOIN_ROOM (Tham gia phòng)

Mục tiêu: tham gia phòng đã tồn tại.

- Request: `{ name }`. Success: `data = RoomInfo { name, user, chatMess }`. Error: `mes = "Room not found"`.
- [X] `src/services/room.service.ts`: hàm gọi `JOIN_ROOM`.
- [X] Modal tham gia phòng (nhập tên phòng).
- [X] Sau khi join thành công thì tải lại danh sách hội thoại (F8).
- [X] (Tùy chọn) Dùng `CHECK_USER_EXIST` ở F17 để kiểm tra trước.

API dùng: JOIN_ROOM.

### F11 - OUT_ROOM (Rời phòng)

Mục tiêu: rời phòng, chặn owner tự rời.

- Request: `{ name }`. Success: `data = { mes: "You left the room successfully!" }`. Error: `mes = "Room not found, or you are not a member (or you are the room owner)"`.
- [X] `src/services/room.service.ts`: hàm gọi `OUT_ROOM`.
- [X] Nút rời phòng trong `ChatDetailPanel` (chỉ hiện với phòng).
- [X] Chặn ở UI: owner không thể rời phòng.
- [X] Sau khi rời thành công thì xóa phòng khỏi danh sách và tải lại.

API dùng: OUT_ROOM.

---

## 9. Module 6 — Hoàn thiện (F18–F19)

| Mã | Feature | Event API | Người phụ trách | Phụ thuộc | Ưu tiên |
|----|---------|-----------|-----------------|-----------|---------|
| F18 | Xóa các tính năng API không hỗ trợ | - | | F4-F17 | Thấp |
| F19 | Kiểm thử và hoàn thiện | - | | Tất cả | Thấp (làm cuối) |

### F18 - Xóa các tính năng API không hỗ trợ

Mục tiêu: chỉ giữ lại những gì API WebSocket hỗ trợ, xóa hẳn phần còn lại.

- [X] Xóa `src/pages/auth/ForgotPasswordPage.tsx` và route `/forgot-password` (API không có quên mật khẩu).
- [X] Xóa `src/pages/notifications/NotificationsPage.tsx`, thư mục `src/components/notifications/`, route `/notifications` và mục "Thông báo" trong menu (API không có thông báo).
- [X] Xóa `src/pages/profile/ProfilePage.tsx`, `src/pages/settings/SettingsPage.tsx` và route tương ứng, bỏ khỏi menu (API không có sửa hồ sơ/cài đặt).
- [X] Xóa `src/pages/contacts/ContactsPage.tsx`, thư mục `src/components/contacts/`, `src/types/contact.types.ts` và mục "Danh bạ" trong menu (API không có kết bạn/danh bạ riêng; người dùng đã nằm trong `GET_USER_LIST`).
- [X] Xóa các type REST không dùng: `contact.types.ts`, `notification.types.ts`, phần thừa trong `user.types.ts`; bỏ các phần không có API trong type socket cũ (typing, đã đọc/chưa đọc, busy/away).
- [X] Xóa `src/data/mockData.ts` sau khi mọi màn hình đã dùng dữ liệu thật.

API dùng: không.

### F19 - Kiểm thử và hoàn thiện

Mục tiêu: chạy thử toàn bộ luồng và sửa lỗi.

- [X] Test luồng: `REGISTER`, `LOGIN`, tải lại trang (`RE_LOGIN`), `LOGOUT`.
- [X] Test `GET_USER_LIST` + chat 1-1 (`GET_PEOPLE_CHAT_MES`, `SEND_CHAT` people) giữa 2 tài khoản (2 trình duyệt/2 máy).
- [X] Test phòng: `CREATE_ROOM`, `JOIN_ROOM`, `GET_ROOM_CHAT_MES`, `SEND_CHAT` room, `OUT_ROOM`.
- [X] Test `CHECK_USER_ONLINE`, `CHECK_USER_EXIST`.
- [X] Test mất mạng: ngắt kết nối rồi có lại (`RE_LOGIN` tự động), tin nhắn vẫn nhận được.
- [X] Kiểm tra hiển thị lỗi từ server (field `mes`).
- [OK] Chạy `npm run build` và `npm run lint`, sửa hết cảnh báo — build/lint đã sạch; sửa 2 lỗi `react-hooks/set-state-in-effect` trong `ChatPage.tsx` bằng cách bọc `setState` trong hàm async lồng nhau (theo pattern `ContactsPage`).
- [X] Rà soát giao diện trên màn hình nhỏ.

API dùng: tất cả.

---

## 10. Thứ tự thực hiện (theo module)

1. **Module 1 - Nền tảng chung (F0–F3)**: F0 làm trước (types + tầng WebSocket); F1, F2 làm song song; F3 làm sớm để các trang dùng lại.
2. **Module 2 - Tài khoản (F4–F7)**: F4 → F5 → (F6 + F7).
3. **Module 3 - Hội thoại (F8, F16, F17)**: F8 là mốc tiếp theo, sau đó F16, F17.
4. **Module 4 - Tin nhắn (F12–F15)**: F12, F13 → F14, F15.
5. **Module 5 - Phòng (F9–F11)**: F9 → F10 → F11.
6. **Module 6 - Hoàn thiện (F18–F19)**: F18 (dọn dẹp) rồi F19 (kiểm thử) làm cuối cùng.

## 11. Ghi chú và điểm cần thống nhất

- Khung code hiện tại đang thiết kế theo kiểu REST (accessToken, email, participants...) nên phần `src/types/` phải viết lại cho khớp API WebSocket (thuộc F0).
- Server báo lỗi ở field `mes`, không phải `data`, cần xử lý riêng khi parse.
- `SEND_CHAT` dùng chung một event cho cả gửi lên và nhận broadcast xuống, lớp WebSocket phải phân biệt được hai trường hợp này (F14, F15).
- Response `OUT_ROOM` bọc `mes` bên trong `data`, khác các event khác (F11).
- `SEND_CHAT` và broadcast không trả về `id` tin nhắn → cần tự sinh id tạm ở client.
- Chủ phòng (owner) không thể tự rời phòng, cần chặn ở UI (F11).
- `GET_USER_LIST` trả về cả phòng (type 1) và bạn chat 1-1 (type 0), không có API riêng cho danh bạ (F8).
- `GET_ROOM_CHAT_MES` trả về cả thông tin phòng + thành viên + tin nhắn trong một response (F12).
- API không hỗ trợ (bỏ hoàn toàn): quên mật khẩu, thông báo, sửa hồ sơ/cài đặt, kết bạn/danh bạ riêng, đang gõ (typing), đã đọc/chưa đọc, trạng thái busy/away, gửi ảnh/file/emoji, avatar, nickname.
- Mật khẩu gửi ở dạng thô qua WebSocket, server tự mã hóa BCrypt, phía client không cần xử lý.
- Đã kiểm tra thực tế: khi kết nối chưa xác thực, server tự gửi `{"event":"AUTH","status":"error","mes":"User not Login"}`. `AUTH` không có trong `chat_API.txt` nên bỏ qua, không thêm xử lý (F0).
- File tạo sẵn nhưng **chưa nơi nào dùng** (chỉ giữ tạm, chưa xóa): `src/utils/datetime.ts`, `src/utils/storage.ts`, `src/utils/validation.ts`, `src/types/api.types.ts`, `src/types/auth.types.ts`. Lưu ý `validation.ts` đang validate email/password — API không hỗ trợ, nên bỏ khi làm F18.

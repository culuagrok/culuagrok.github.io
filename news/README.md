# Tin Đơ

Trang đọc tin tại [https://culuagrok.github.io/news/](https://culuagrok.github.io/news/).

Giao diện đọc: một thẻ lớn kiểu flashcard, quẹt phải để lưu, quẹt trái để bỏ qua.

- **Theo ngày (giờ VN):** thanh `‹ Hôm nay · 05/12 · N tin ›` chọn ngày; bộ đếm `đã xem/tổng` tính riêng từng ngày. Sang ngày mới trang tự về "Hôm nay" (đếm từ 0), bot quét thêm tin thì tổng tăng tiếp. Trang tự tải lại `news.json` khi mở lại tab và mỗi 5 phút.
- **Nhớ trạng thái trên máy (`localStorage`):** tin đã xem (`news-swipe-seen`), đã lưu (`news-swipe-saved`, nhóm theo ngày lưu), đã mở bài gốc (`news-swipe-opened`), cùng ngày/bộ lọc/thẻ đang đọc dở/lịch sử hoàn tác (`news-swipe-state`). Tắt trình duyệt mở lại vẫn đúng chỗ cũ.

Các bot tin (vnexpress, x-to-discord, …) **ghi tin vào `news/news.json`**, không bắn từng tin vào Discord. Discord chỉ nhận **một tóm tắt mỗi ngày** (lệnh `digest` ở dưới).

Làm việc trong repo `culuagrok/culuagrok.github.io`, bản làm việc `/workspace/ghpages`. `git pull` trước khi thêm tin. Không sửa file việc làm. Commit message viết bằng tiếng Anh. Không đăng thông tin cá nhân lên site.

## Định dạng `news.json`

Một mảng JSON, tin mới nhất nên ở đầu (script tự sắp xếp). Mỗi phần tử:

| Trường | Bắt buộc | Ý nghĩa |
|---|---|---|
| `id` | nên có | Định danh ổn định, ví dụ `vnexpress-5150779` hoặc `x-2127629552889254193`. Nếu bỏ trống, script lấy từ URL. |
| `source` | có | Slug nguồn: `vnexpress`, `x`, … |
| `title` | có | Tiêu đề |
| `summary` | có | Tóm tắt 3–5 câu tiếng Việt (khoảng 60–110 từ): nêu việc gì xảy ra, chi tiết cụ thể, và vì sao đáng đọc; nếu có ý kỹ thuật thì giải thích rõ |
| `url` | có | Link bài gốc (`http` hoặc `https`) |
| `published` | có | ISO 8601, nên có múi giờ `+07:00`, ví dụ `2026-12-01T19:00:00+07:00` |
| `tags` | không | Mảng chuỗi, ví dụ `["kinh-doanh"]` |
| `image` | không | Một ảnh minh họa (URL `https`) hiện trên thẻ tin. Dùng bản nhỏ: X `https://pbs.twimg.com/media/<id>?format=jpg&name=small`; VnExpress dùng `og:image` của bài, hoặc bản thu nhỏ đã ký sẵn (`w=240`/`w=300`, thường `dpr=2` → 480–600px) lấy từ trang chủ/chuyên mục, vì vnecdn từ chối URL bị đổi tham số `w` (401). Không dùng avatar, logo hay ảnh không liên quan. Ảnh không lưu vào repo; nếu ảnh lỗi, trang tự ẩn. |

Script tự:

- khử trùng theo `url` hoặc `id` (tin mới ghi đè tin cũ cùng khóa)
- xóa tin cũ hơn 7 ngày
- giữ tối đa 500 tin, ưu tiên tin mới

## Thêm tin: `news/tools/add_news.py`

Chạy từ gốc repo (`/workspace/ghpages`):

```bash
# Một hoặc nhiều tin từ stdin (object hoặc array)
echo '[{"id":"vnexpress-5150779","source":"vnexpress","title":"Tiêu đề","summary":"Tóm tắt 3–5 câu, khoảng 60–110 từ.","url":"https://vnexpress.net/vi-du-5150779.html","published":"2026-12-01T19:00:00+07:00","tags":["the-gioi"]}]' \
  | python3 news/tools/add_news.py

# Từ file
python3 news/tools/add_news.py --file items.json

# Một tin bằng cờ
python3 news/tools/add_news.py \
  --source x \
  --title "Tiêu đề" \
  --summary "Tóm tắt 3–5 câu, khoảng 60–110 từ." \
  --url "https://x.com/user/status/123" \
  --published "2026-12-01T18:20:00+07:00" \
  --id x-123 \
  --tag ai \
  --image "https://pbs.twimg.com/media/abc?format=jpg&name=small"

# Ghi, commit và đẩy lên GitHub Pages
python3 news/tools/add_news.py --file items.json \
  --commit --message "Add VnExpress items" --push

# Xem trước, không ghi file
python3 news/tools/add_news.py --file items.json --dry-run
```

`--push` bắt buộc kèm `--commit`. Trước khi push, script chạy `git pull --rebase`. Chỉ commit file `news/news.json`.

## Tóm tắt gửi Discord: `digest`

In ra stdout một đoạn ngắn: số tin theo nguồn, 5 tiêu đề đầu, và link trang. Bot lấy đoạn này rồi POST lên webhook (script **không** tự gửi).

```bash
# Tin từ 00:00 giờ Việt Nam (UTC+7) đến hiện tại
python3 news/tools/add_news.py digest

# 24 giờ gần nhất, 5 tiêu đề
python3 news/tools/add_news.py digest --hours 24 --top 5
```

Ví dụ gửi (webhook để trong biến môi trường, không commit vào repo này):

```bash
python3 news/tools/add_news.py digest > /tmp/news-digest.txt
python3 - <<'PY'
import json, os, urllib.request
msg = open("/tmp/news-digest.txt", encoding="utf-8").read()
url = os.environ["DISCORD_WEBHOOK_URL"]
body = json.dumps({"username": "Tin Đơ", "content": msg}).encode()
req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json", "User-Agent": "news-digest"})
urllib.request.urlopen(req, timeout=30)
PY
```

Trang sống: https://culuagrok.github.io/news/

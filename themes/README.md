# Themes

The site uses four clean, original minimalist themes. Switch anytime with the top-bar toggle or `Ctrl+K` / `Cmd+K`. The selection is saved in `localStorage["jb-theme"]`.

| id | Label | Description | Source |
|---|---|---|---|
| `light` (default) | Sáng | Tối giản, nền sáng dịu, độ tương phản cao | `themes/light/theme.css` |
| `dark` | Tối | Nền than trầm, dịu mắt ban đêm | `themes/dark/theme.css` |
| `paper` | Giấy đọc sách | Tông giấy ấm (sepia), dễ đọc bài dài | `themes/paper/theme.css` |
| `slate` | Đêm xanh | Nền xanh đậm kết hợp điểm nhấn ngọc lục bảo | `themes/slate/theme.css` |

## Build

```sh
npm install
npm run build:css
```

`src/tailwind.css` compiles the default `light` palette + shared layout into `assets/tailwind.css`. The three additional themes (`dark`, `paper`, `slate`) are compiled into `assets/themes/<id>.css` and loaded on demand.

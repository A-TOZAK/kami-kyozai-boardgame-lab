# GitHub Pages 公開手順

## 1. リポジトリを作る

GitHub で新しいリポジトリを作成し、このフォルダの中身を push します。

```bash
git init
git add .
git commit -m "Initial board game lab"
git branch -M main
git remote add origin git@github.com:USER/REPOSITORY.git
git push -u origin main
```

## 2. Pages を有効にする

GitHub のリポジトリ画面で `Settings` → `Pages` を開きます。

- Source: `Deploy from a branch`
- Branch: `main`
- Folder: `/root`

## 3. 公開後に確認する

数分後に表示される Pages URL を開き、以下を確認します。

- トップ画面が表示される
- 3つのゲームを切り替えられる
- スマホ幅でもボタンが押しやすい
- README に音素材の出典が残っている

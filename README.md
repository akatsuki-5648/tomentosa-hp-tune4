# TUNE４｜桐の花06を演出・シンボル・タブへ反映 v21

2026-12-12 21:04:05 JST。[確認サイト](https://akatsuki-5648.github.io/tomentosa-hp-tune4/?review=flower06-v21) / [固定版](https://github.com/akatsuki-5648/tomentosa-hp-tune4/tree/review-20261212-flower06-all-symbols-v21)。

## 変更

- 茶色い萼、下向きの花首、深い五裂、外へ返る先端を持つ花06へ。茎は根元から萼まで一本の曲線。Blenderの立体と生長/風のキーから制作。
- 導入204コマ/8.5秒/24fpsの透過WebMとPNG代替、ナビ/フッター/左の帯/メニュー/下層装飾のシンボルを更新。展開メニューは開花後の風73コマを使用。
- 7サイズのPNGと4サイズ内蔵のICO。企業48頁の静的head、JSとCocoon所有頁/投稿のsite_icon参照を更新。
- 社名の文字と筆書き、ロゴ着地後に背景を始める順序、追従ナビ/ハンバーガー/停止/本文/写真と工程の機能を保持。

<img src="assets/brand/header100/tune4-flower06-icon-512-v21.png" width="180" alt="採用した新しい桐の花シンボル">

<img src="verification/flower06-intro-v21-sp.jpg" width="240" alt="スマホ幅の導入で開花した新しい桐の花">

<img src="verification/flower06-header-v21-sp.jpg" width="240" alt="ロゴ着地後に背景が始まったスマホの追従ナビ">

## 制作元と確認範囲

制作元はBlenderの3Dメッシュ/Bezier/形状キー。Web側は書き出した透過動画を使い、非対応時はPNG連番を使う。タブは完成形のPNG/ICO。Blender原本を訪問者へ配信したり、訪問ごとにBlenderで描画する構造ではない。

204PNGと7アイコン、透過動画204+73フレームを全復号。204枠の確認索引を全件目視し、原寸の確認と区別。Windows Chromium Nativeで自然終了/実SKIP、PNG代替、1280/1440と390、touch1/coarse、高さ変化、章帯/footer/展開メニュー/ロゴ停止/SPmenu/LP読込完了/ICO復号を限定確認。音なし。48頁の静的mainはv20とbyte一致。全48本文Nativeの達成とは別。

旧v20（56ca638）固定タグと、名前を付けた旧一式BUKをローカルに保持。旧原本/詳細/失敗は削除せず、現在参照をv21へ変更。

## 継続する残件

v20の通常条件60fps/CPU4倍低速24.75fpsは当時の計測。CPU4xの目標は未達のまま残し、このv21で再計測した値とはしない。実端末/Safari/実WP/PHP/問い合わせ送信/全48本文/実タブhidden切替/タブ枠そのもののUIピクセルは未確認。画像の表示・通知・保存と、実機の承認を分けている。

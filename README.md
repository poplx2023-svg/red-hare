# 赤兔 · Red Hare

**一个 HTML 文件，骑着赤兔闯过虎牢关。**

Ride as Lü Bu in a 1.52 MB Three Kingdoms action RPG. One file, playable offline.

**[在线试玩](https://poplx2023-svg.github.io/red-hare/#zh)　·　[Play in English](https://poplx2023-svg.github.io/red-hare/#en)　·　[8 秒实机 / Watch](https://poplx2023-svg.github.io/red-hare/ride.mp4)　·　[离线下载 / Download](https://github.com/poplx2023-svg/red-hare/raw/refs/heads/play/docs/index.html)**

[![吕布骑赤兔渡过汜水。点击进入游戏。Lü Bu crossing the river on Red Hare.](media/river.jpg)](https://poplx2023-svg.github.io/red-hare/)

[English guide](ENGLISH.md)　·　[我们怎样用 GPT-6.3 制作《赤兔》](MAKING-OF.md)　·　[阅读源码](src/)　·　[测试方法和结果](QA.md)

## 第一趟，先听马蹄声

用带键盘和鼠标的电脑打开游戏，推荐开启硬件加速的 Chrome。初次载入时，浏览器会在本地生成地形、建筑、马匹和盔甲。按下第一个操作键后，声音才会响起。

- **去汜水**　按 **Y**，再按住 **Shift + W**。听赤兔从泥土踏进浅水的声音。按 **Z** 换到另一侧，**O** 暂停拍照。按 **R** 重来，**Y** 回到战役。
- **去虎牢关**　新开局沿大路向前疾驰。接战后按 **U** 发动无双，按住 **J** 挥戟连击。冲过敌阵后按 **R** 锁定目标，按住 **W** 拨马回身。
- **打完第一仗**　顺金色路标去许昌，按 **E** 进城见曹操。也能绕道新野、建业，招募伙伴，押送粮车，或者打下自己的城。

| 市集 · 进城接委托 | 攻城 · 率部破门 |
| --- | --- |
| ![城内的行人、摊位和楼阁](media/market.jpg) | ![跟随攻城部队穿过南门](media/siege.jpg) |

## 键位

| 操作 | 按键 |
| --- | --- |
| 移动、加速、越障 | WASD、Shift、骑马时 X |
| 转动视角、缩放 | 鼠标或方向键、滚轮 |
| 上马、下马、唤马 | F |
| 攻击、格挡、闪避 | 左键或 J、右键或 K、空格 |
| 选择格挡方向 | A、松开方向键、D。看准时机按 K 招架 |
| 切换戟和弓、瞄准、射箭 | Q、R、按住 J 蓄力后松开 |
| 冲锋、集结、坚守 | 1、2、3 |
| 入城、交谈、部曲、地图 | E、T、Tab、M |
| 战外保存、暂停及画质、帮助、切换语言 | G、P、H、L |

试骑需要离开交战、护送和试炼。存档保存在当前浏览器，网页和下载版可能使用不同的存档空间。尚未适配手机触控。

## 这 1.52 MB 里面有什么

下载 [index.html](docs/index.html) 即可离线游玩。文件已有 Three.js、游戏代码和界面，不需要再下载模型、贴图、音频或模型权重。主画面使用 WebGL 2。支持 WebGPU 时，可用它计算地平遮光。

据项目发起人记录，我们全程使用 **GPT-6.3**，在 Codex 中写代码、跑浏览器、检查画面和修正动作。我们最初做出了一匹跑起来会滑的马。后来我们把每只蹄子的坐标记下来，才看清问题。马过横杆时还会后蹄先落地，连击测试也曾因为少跑了几帧而报错。[制作手记](MAKING-OF.md) 里写了排查过程、修复前后的数据和仍然没解决的地方。

## 从源码重新打包

用 Python 3.9 或更新版本，在仓库根目录执行以下命令。打包只用标准库。

```sh
python3 tools/pack.py
python3 tools/pack.py --check
```

修改 [src](src/) 下的文件后重新打包，浏览器打开 `docs/index.html`。想自己验证落地顺序，可以跑 [80 组跳跃测试](QA.md)。

如果你愿意再骑一圈，欢迎给项目点一颗 **Star**。遇到穿模、闪烁或帧率问题，欢迎[提交 Issue](https://github.com/poplx2023-svg/red-hare/issues/new)，写下地点、按键、浏览器和显卡型号。请先裁去截图里的私人信息。

[第三方组件与使用说明](NOTICE.md)

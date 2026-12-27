# 验证《赤兔》 · Testing Red Hare

[中文说明](README.md) · [English guide](ENGLISH.md) · [制作手记](MAKING-OF.md)

## Check the package · 检查单文件

```sh
python3 tools/pack.py --check
```

This reads the local sources, reassembles the game in memory and checks every byte against [docs/index.html](docs/index.html). It does not download dependencies or change files.

首个公开版本为第八版。游戏文件大小为 1,523,731 字节。SHA-256 为 `d550f9297d728ebaac6a18da8de9181698a15e5b840f79accb2d371495649a65`。本页的版本数据只对应这份文件。

## Try it by hand · 手动复现

1. Save the HTML, disconnect and open the file on a computer with WebGL 2. Press **L** to change languages and **G** to save. 离线打开文件，按 **L** 切换语言，按 **G** 存档。
2. Press **Y** and hold **Shift + W** without steering. Watch for “Across”. Press **O** twice, then **Y**. The original campaign objective should return. 进入试骑后直驰对岸，看到“已渡河”后进出拍照模式，再返回战役，检查原来的目标。
3. Reload and gallop through Tiger Gate. Press **U** and hold **J**. Look for the combo counter. Try **F** to dismount, then **Q** to switch weapons. 刷新后冲过虎牢关，发动无双、连击、下马和换弓。

## Run the browser tests · 浏览器自动测试

The optional tests use Python 3.9+, the Playwright Python package and Chromium. Our run used Playwright 1.58.0 on macOS. The first two commands fetch the test tools. Skip them if already installed. The game itself needs none of these.

```sh
python3 -m pip install playwright==1.58.0
python3 -m playwright install chromium
python3 tests/play.py
```

Run in a Python virtual environment with WebGL 2 available. Use standard Python execution, so assertions stay enabled.

- [play.py](tests/play.py) opens the unmodified file offline with a fresh browser profile. It switches languages, saves, crosses the river with keyboard input, enters photo mode and restores the campaign. The test compares player, horse and quest data and fails on browser errors or HTTP(S) requests.
- [jumps.js](tests/jumps.js) runs inside a temporary copy. It replaces the animation loop with fixed 1/60 s simulation steps. A sample counts as contact when the hoof probe is less than 14 mm above ground after touchdown begins. The leading forehoof must contact within two steps. The first hind hoof must follow it within the 20-step window. The test also checks landing compression and a maximum allowed penetration of 55 mm. The published game contains no probe.

公开版复跑结果为渡河 5.52 秒、战役恢复正确、跳跃 80 组全部通过，未发现浏览器报错或 HTTP(S) 请求。计时为游戏内读数。早期开发期间另做了包括战斗、存档、城镇和音频在内的 47 组检查。公开脚本只复现上面列出的子集。

## Performance sample · 开发期短测

Apple M4 Pro · headless Chromium · ANGLE Metal · Balanced · offline · 130 frames per scene · one pixel read back per frame. Values are mean frames per second. The siege began with 75 versus 49 soldiers. Some were already down by the melee sample.

| Resolution | Opening 开场 | Approach 接近城门 | Melee 攻城近战 | River 河畔 |
| --- | ---: | ---: | ---: | ---: |
| 1280 × 800 | 117.5 | 91.8 | 80.8 | 118.0 |
| 1920 × 1080 | 94.6 | 76.8 | 66.9 | 101.5 |

These brief measurements cannot predict sustained performance on other devices. The public tests above do not run this benchmark. Desktop Safari frame rate, native pointer lock across browsers and mobile play remain unverified.

已知不足包括混战时武器和衣物偶尔穿插、细草及鬃毛闪动、远景重复和下马瞬间镜头跳变。欢迎在 [Issues](https://github.com/poplx2023-svg/red-hare/issues) 提供复现步骤。请勿贴出完整浏览器配置、个人路径或其他隐私信息。

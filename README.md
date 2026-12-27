# yanzhiplus

静态多页游戏。保留根目录的页面地址，部署时一起发布 HTML、无扩展名的 `ziweimoniq` 和 `src/`。服务器应以 UTF-8 HTML 提供 `ziweimoniq`。主站仍从原 CDN 加载 CryptoJS，图片沿用原外链。

## 目录与加载顺序

- `src/pages/<页面名>/` 存放页面样式和独立页面脚本。退休页对应 `retirement`。
- `src/game/` 保存主站游戏逻辑。首页按 main → lottery → scalping → battleSystem → texas → interaction 同步执行。
- 时区、马桶挑战和退休页在各自的闭包内管理状态。退休页通过 data-action 和 data-value 绑定按钮。
- 主站仍有内联事件和动态生成的 HTML，依赖传统脚本的全局作用域。请保留加载顺序，避免给单个文件加 async 或直接切换到 module。

## 原版兼容

以 ea17a0c 为基准。同一脚本中的同名函数声明只保留最后生效的一份。跨脚本有两处依赖加载时机的替换，后加载的文件在入口显式赋值，确保先加载的脚本初始化时仍可使用早期实现。

| 名称 | 初始实现 | 最终实现 |
| --- | --- | --- |
| showWinningAnimation | lottery | texas |
| formatLargeNumber | battleSystem | interaction |

主站、SX 和 ZW 包含混淆代码。主站按顶层语句分行，保留原字符串表、数值、函数体及存档逻辑。更改同名函数的调用归属会影响玩法表现。

## 检查

运行时无需构建。开发检查使用 Node.js 20，在仓库根目录执行 `npm ci` 和 `npm test`。Acorn 仅用于检查脚本语法和顶层声明。测试还检查九个页面的资源引用及脚本顺序，不覆盖动态写入 window 或全部游戏流程。

手工回归时请使用独立浏览器配置，检查主站试玩和玩法面板、退休开局与信贷、时区切换、马桶挑战开局和尖叫按钮。跨页面换汇依赖原有父页面来源，离线测试无法验证实际到账。

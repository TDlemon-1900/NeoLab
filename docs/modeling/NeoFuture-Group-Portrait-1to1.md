# NeoFuture 三角色拥抱合照规范

## 目标

合照页以用户提供的参考图作为构图基准。场景保持 ACT、CONNECT、THINK 的真实程序化模型、原有配饰和 soda 配色。画面使用横向摄影棚构图，角色落在同一条接触线，CONNECT 负责从两侧环抱 ACT 与 THINK。

## 组件归属

| 角色或组件 | Three.js 归属 | 语义归属 | 说明 |
| --- | --- | --- | --- |
| ACT 身体 | `roleData[ACT].model > Body` | ACT | 17 齿轮波纹身体 |
| ACT 配饰 | `roleData[ACT].model > Accessory` | ACT | 蓝色六片棒球帽 |
| ACT 表情 | `roleData[ACT].model > Eyes` | ACT | 定稿表情保持不变 |
| CONNECT 身体 | `roleData[CONNECT].model > Body` | CONNECT | 连续曲面身体和内置触手结构 |
| CONNECT 配饰 | `roleData[CONNECT].model > Accessory` | CONNECT | 绿色星形眼镜 |
| CONNECT 拥抱手臂 | `CONNECT · hug arms` | CONNECT | 两条独立紫色弧形 TubeGeometry，用于复刻参考图中的拥抱动作 |
| THINK 身体 | `roleData[THINK].model > Body` | THINK | 圆角三角身体 |
| THINK 配饰 | `roleData[THINK].model > Accessory` | THINK | 完整红色耳机，包含头梁、耳罩、金属环和电平条 |
| 地面阴影 | `Scene · soft ground shadow` | SCENE | 不属于任何角色，只表达参考图中的接触阴影 |

每个角色根节点、模型根节点、身体网格和配饰组都写入 `userData.semanticOwner`。拥抱手臂和手部写入 CONNECT 归属及左右像素角色，便于后续导出语义蒙版、染色板或交互热区。

## 参考图像素布局

坐标使用参考图宽高归一化值，原点在左上角。

| 区域 | X 范围 | Y 范围 | 像素角色 |
| --- | --- | --- | --- |
| ACT 主体与帽子 | 0.08–0.42 | 0.20–0.84 | 黄色主体、蓝帽、黑色表情 |
| CONNECT 主体与眼镜 | 0.34–0.66 | 0.14–0.84 | 紫色主体、绿色星形眼镜 |
| THINK 主体与耳机 | 0.57–0.95 | 0.26–0.84 | 青绿色主体、红耳机、黑色表情 |
| CONNECT 左拥抱臂 | 0.04–0.23 | 0.45–0.74 | 紫色外圈手臂 |
| CONNECT 右拥抱臂 | 0.77–0.96 | 0.45–0.74 | 紫色外圈手臂 |
| 接触阴影 | 0.04–0.96 | 0.78–0.90 | 场景级柔和阴影 |

## 建模约束

- 三个角色继续调用 `createACT`、`createCONNECT` 和 `createTHINK`，不使用截图替代模型。
- 所有角色配饰保持可见，合照页不调用隐藏配饰的分支。
- CONNECT 的拥抱手臂是 CONNECT 的语义扩展，材质取自 `finishes.soda.CONNECT`。
- 角色横向靠拢，ACT 与 THINK 位于两侧前层，CONNECT 位于中间并保持眼镜清晰可见。
- 背景使用暖白摄影棚色，地面只保留接触阴影，避免额外旋转装饰破坏参考图的像素归属。

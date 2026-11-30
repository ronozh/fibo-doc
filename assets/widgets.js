/* Market Data Tutorial - interactive widgets.
 * Pure vanilla JS + inline SVG. No libraries, no network. Every number is illustrative.
 * Usage: <div class="widget" data-widget="bond-price"></div>
 */
(function () {
  'use strict';

  // ------------------------------------------------------------------ language
  var ZH = (document.documentElement.getAttribute('lang') || '').indexOf('zh') === 0;
  var DICT = {
  "Bond price versus yield": "债券价格与收益率",
  "A fixed-coupon bond priced on a coupon date (no accrued interest). Move the yield and watch the price move the other way while the coupon stays fixed. The dashed line is the duration (straight-line) estimate; the gap between it and the curve is convexity.": "在付息日定价的固定票息债券（无应计利息）。拖动收益率，观察价格反向变动，而票息保持不变。虚线是久期（直线）估算，它与曲线之间的差距就是凸性。",
  "Coupon rate": "票面利率",
  "Years to maturity": "剩余年限",
  "Market yield": "市场收益率",
  "Coupon frequency": "付息频率",
  "Annual": "每年一次",
  "Semi-annual (AGS style)": "每半年一次（澳大利亚国债方式）",
  "Price (exact)": "价格（精确值）",
  "Duration estimate at current yield": "当前收益率下的久期估算",
  "Price per 100 face": "每 100 面值价格",
  "Change vs coupon-yield price": "相对票息收益率价格的变化",
  "Macaulay duration": "麦考利久期",
  "Modified duration": "修正久期",
  "DV01 per 100 face": "每 100 面值的 DV01",
  "DV01 per A$1m face": "每 100 万澳元面值的 DV01",
  "Convexity": "凸性",
  "Yield (% p.a.)": "收益率（年化 %）",
  "Price per 100": "每 100 面值价格",
  "Yield equals coupon, so the bond prices at par (100).": "收益率等于票面利率，因此债券按面值（100）定价。",
  "Yield is above the coupon, so the bond trades at a discount (below 100): buyers need a lower price to earn the higher market yield.": "收益率高于票面利率，因此债券折价交易（低于 100）：买方需要更低的价格才能获得更高的市场收益率。",
  "Yield is below the coupon, so the bond trades at a premium (above 100).": "收益率低于票面利率，因此债券溢价交易（高于 100）。",
  "FRN price after a rate shock": "利率冲击后的浮息债价格",
  "A quarterly floating-rate note paying 3-month BBSW + a quoted margin. The current coupon was fixed at the last reset. Shock BBSW part-way through the period, or widen the credit spread, and compare with a fixed-rate bond of the same maturity. Simplified: flat forward curve, 91-day current period, ACT/365.": "按季付息的浮息债，票息为 3 个月 BBSW 加报价利差。本期票息已在上次重置日确定。在计息期中途冲击 BBSW，或扩大信用利差，并与同期限的固定利率债券比较。简化假设：远期曲线平坦，本期 91 天，ACT/365。",
  "Quoted margin over BBSW": "相对 BBSW 的报价利差",
  "BBSW at last reset": "上次重置时的 BBSW",
  "BBSW now (after shock)": "当前 BBSW（冲击后）",
  "Days since last reset": "距上次重置天数",
  "Change in credit spread": "信用利差变化",
  "Price vs BBSW shock": "价格与 BBSW 冲击",
  "Price vs credit spread change": "价格与信用利差变化",
  "FRN clean price": "浮息债净价",
  "Fixed-rate bond clean price": "固定利率债券净价",
  "FRN dirty price": "浮息债全价",
  "Accrued interest": "应计利息",
  "FRN change vs no shock": "浮息债相对无冲击的变化",
  "Fixed bond clean price": "固定利率债券净价",
  "Fixed bond change": "固定利率债券变化",
  "Clean price per 100": "每 100 面值净价",
  "Option premium: Garman-Kohlhagen (FX Black-Scholes)": "期权费：Garman-Kohlhagen 模型（外汇版 Black-Scholes）",
  "An AUD/USD option: AUD is the base currency, USD the quote currency, premium shown in USD pips (0.0001 USD per AUD). Change volatility, strike and time and watch the premium and the Greeks. Defaults match the worked example in the text.": "AUD/USD 期权：AUD 为基础货币，USD 为报价货币，期权费以美元点数表示（每澳元 0.0001 美元）。调整波动率、行权价和期限，观察期权费和希腊字母的变化。默认值与正文算例一致。",
  "Option type": "期权类型",
  "AUD call / USD put": "AUD 看涨 / USD 看跌",
  "AUD put / USD call": "AUD 看跌 / USD 看涨",
  "Spot AUD/USD": "AUD/USD 即期汇率",
  "Strike": "行权价",
  "Implied volatility": "隐含波动率",
  "Days to expiry": "距到期天数",
  "USD rate (quote ccy)": "美元利率（报价货币）",
  "AUD rate (base ccy)": "澳元利率（基础货币）",
  "Value vs spot": "价值与即期汇率",
  "Premium vs volatility": "期权费与波动率",
  "Premium vs strike": "期权费与行权价",
  "Forward": "远期汇率",
  "Premium (USD pips)": "期权费（美元点）",
  "Premium % of AUD notional": "期权费占澳元名义本金 %",
  "Premium on A$10m (USD)": "1000 万澳元的期权费（美元）",
  "Spot delta": "即期 Delta",
  "Forward delta": "远期 Delta",
  "Vega per 1 vol pt (USD on A$10m)": "每 1 个波动率点的 Vega（1000 万澳元，美元）",
  "Theta per day (USD on A$10m)": "每日 Theta（1000 万澳元，美元）",
  "Gamma: delta change per 1 big figure": "Gamma：每 1 个大数（0.01）Delta 的变化",
  "strike": "行权价",
  "forward": "远期",
  "Value (USD pips)": "价值（美元点）",
  "Implied volatility (%)": "隐含波动率（%）",
  "<div class=\"w-legend\"><span><i style=\"background:var(--s1)\"></i>Value today</span><span><i style=\"background:var(--s2)\"></i>Payoff at expiry</span></div>": "<div class=\"w-legend\"><span><i style=\"background:var(--s1)\"></i>当前价值</span><span><i style=\"background:var(--s2)\"></i>到期收益</span></div>",
  "<div class=\"w-legend\"><span><i style=\"background:var(--s1)\"></i>Premium: rises almost linearly with volatility near the money</span></div>": "<div class=\"w-legend\"><span><i style=\"background:var(--s1)\"></i>期权费：平值附近随波动率几乎线性上升</span></div>",
  "<div class=\"w-legend\"><span><i style=\"background:var(--s1)\"></i>Premium at a single volatility. Out-of-the-money strikes are cheaper.</span></div>": "<div class=\"w-legend\"><span><i style=\"background:var(--s1)\"></i>单一波动率下的期权费。虚值行权价更便宜。</span></div>",
  "The strike is at the forward (ATMF): call and put premiums are equal.": "行权价等于远期汇率（ATMF）：看涨与看跌期权费相等。",
  "Square-root-of-time volatility scaling": "波动率的时间平方根换算",
  "If daily returns are independent with the same variance, variances add over time, so volatility grows with the square root of the horizon, not linearly. The fan shows simulated paths with the &plusmn;1 standard deviation envelope.": "如果每日收益相互独立且方差相同，方差随时间相加，因此波动率随期限的平方根增长，而不是线性增长。扇形图显示模拟路径以及 &plusmn;1 个标准差的包络线。",
  "Annual volatility": "年化波动率",
  "Horizon (trading days)": "期限（交易日）",
  "Trading days per year": "每年交易日数",
  "252 (common)": "252（常用）",
  "260 (weekdays)": "260（工作日）",
  "365 (calendar)": "365（日历日）",
  "Price level (e.g. AUD/USD)": "价格水平（如 AUD/USD）",
  "Volatility vs horizon": "波动率与期限",
  "Simulated paths": "模拟路径",
  "Re-run simulation": "重新模拟",
  "Daily volatility": "日波动率",
  "Horizon volatility": "期限内波动率",
  "1 s.d. move (price units)": "1 个标准差变动（价格单位）",
  "99% one-tail move (2.326 s.d.)": "99% 单尾变动（2.326 个标准差）",
  "Wrong linear scaling": "错误的线性换算",
  "Volatility over horizon (%)": "期限内波动率（%）",
  "Trading days": "交易日",
  "Cumulative return (%)": "累计收益率（%）",
  "<div class=\"w-legend\"><span><i style=\"background:var(--s1)\"></i>&radic;time scaling (correct under independence)</span><span><i style=\"background:var(--s2)\"></i>Linear scaling (wrong)</span></div>": "<div class=\"w-legend\"><span><i style=\"background:var(--s1)\"></i>&radic;时间换算（独立假设下正确）</span><span><i style=\"background:var(--s2)\"></i>线性换算（错误）</span></div>",
  "<div class=\"w-legend\"><span><i style=\"background:var(--s1)\"></i>40 simulated paths</span><span><i style=\"background:var(--s2)\"></i>&plusmn;1 s.d. envelope = daily vol &times; &radic;days</span></div>": "<div class=\"w-legend\"><span><i style=\"background:var(--s1)\"></i>40 条模拟路径</span><span><i style=\"background:var(--s2)\"></i>&plusmn;1 个标准差包络 = 日波动率 &times; &radic;天数</span></div>",
  "Convert a delta to a strike": "将 Delta 换算为行权价",
  "FX option markets quote volatility by delta (for example 25-delta), not by strike. To price or risk-manage an option you must convert the delta back to a strike. The answer depends on the delta convention.": "外汇期权市场按 Delta（例如 25 Delta）而不是按行权价报价波动率。要为期权定价或管理风险，必须把 Delta 换算回行权价，而结果取决于所用的 Delta 惯例。",
  "Option": "期权",
  "Call on base currency": "基础货币看涨",
  "Put on base currency": "基础货币看跌",
  "Delta convention": "Delta 惯例",
  "Premium-adjusted spot delta": "期权费调整的即期 Delta",
  "Premium-adjusted forward delta": "期权费调整的远期 Delta",
  "Delta (absolute)": "Delta（绝对值）",
  "Volatility at that delta": "该 Delta 对应的波动率",
  "Spot": "即期汇率",
  "Quote-ccy rate (USD)": "报价货币利率（USD）",
  "Base-ccy rate (AUD)": "基础货币利率（AUD）",
  "Moneyness K/F": "价值状态 K/F",
  "Premium (quote-ccy pips)": "期权费（报价货币点）",
  "Check: spot delta": "验算：即期 Delta",
  "Check: forward delta": "验算：远期 Delta",
  "Yield curve: pillars and interpolation": "收益率曲线：支点与插值",
  "Pillars are the tenors where the curve is pinned by market quotes. Everything between them comes from the interpolation method. Bump one pillar and see how far the change spreads, and look at the forward rates, which expose kinks the zero curve hides. Rates are continuously compounded zero rates; numbers are illustrative.": "支点是曲线被市场报价固定的期限，支点之间的部分全部来自插值方法。微调一个支点，看变化会扩散多远；再看远期利率，它会暴露零息曲线所隐藏的拐折。利率为连续复利零息利率，数字均为示意。",
  "Interpolation": "插值方法",
  "Linear on zero rates": "零息利率线性插值",
  "Flat forward (linear log discount factor)": "平坦远期（对数贴现因子线性）",
  "Natural cubic spline on zero rates": "零息利率自然三次样条",
  "Monotone cubic on zero rates": "零息利率单调三次插值",
  "Pillar to bump": "微调的支点",
  "Bump size": "微调幅度",
  "Query tenor": "查询期限",
  "Zero curve and forwards": "零息曲线与远期利率",
  "Effect of the bump": "微调的影响",
  "Discount factor": "贴现因子",
  "Tenor (years)": "期限（年）",
  "Rate (% p.a., cont. comp.)": "利率（年化 %，连续复利）",
  "Change (bp)": "变化（基点）",
  "<div class=\"w-legend\"><span><i style=\"background:var(--s1)\"></i>Interpolated zero curve (dots are pillars)</span><span><i style=\"background:var(--s2)\"></i>3-month forward rates</span></div>": "<div class=\"w-legend\"><span><i style=\"background:var(--s1)\"></i>插值后的零息曲线（圆点为支点）</span><span><i style=\"background:var(--s2)\"></i>3 个月远期利率</span></div>",
  "<div class=\"w-legend\"><span><i style=\"background:var(--s1)\"></i>Change in zero rate</span><span><i style=\"background:var(--s2)\"></i>Change in 3M forward</span></div>": "<div class=\"w-legend\"><span><i style=\"background:var(--s1)\"></i>零息利率变化</span><span><i style=\"background:var(--s2)\"></i>3 个月远期利率变化</span></div>",
  "Linear on zero rates is local (a bump only moves the two neighbouring segments) but the forward curve has jumps at every pillar.": "零息利率线性插值是局部的（微调只影响相邻两段），但远期曲线在每个支点处都会跳变。",
  "Flat forward gives a step-shaped forward curve: simple, local and robust, common for discounting curves in production.": "平坦远期得到阶梯状的远期曲线：简单、局部、稳健，常用于生产环境的贴现曲线。",
  "A natural cubic spline is smooth but not local: bump one pillar and every tenor moves, with ripples of the opposite sign. This makes risk by pillar harder to read.": "自然三次样条平滑但非局部：微调一个支点，所有期限都会变动，并出现反向波纹，使按支点的风险更难解读。",
  "Monotone cubic is smooth, avoids overshooting between pillars and keeps bumps fairly local. Production curves often use monotone-convex or similar schemes.": "单调三次插值平滑，避免在支点之间过冲，并使微调影响基本保持局部。生产曲线常用单调凸（monotone-convex）或类似方法。",
  "FX volatility smile from ATM, risk reversals and butterflies": "由 ATM、风险逆转和蝶式构建外汇波动率微笑",
  "FX option brokers quote five numbers per expiry: ATM volatility, the 25-delta and 10-delta risk reversals (call vol minus put vol) and butterflies (average wing vol minus ATM). Rebuild the smile, convert each delta to a strike, and check for butterfly arbitrage. Simplified smile-strangle convention; spot delta; AUD/USD defaults.": "外汇期权经纪商对每个到期日报五个数：ATM 波动率、25 Delta 和 10 Delta 的风险逆转（看涨波动率减看跌波动率）以及蝶式（两翼平均波动率减 ATM）。重建微笑曲线，把各 Delta 换算为行权价，并检查蝶式套利。采用简化的 smile-strangle 惯例、即期 Delta 和 AUD/USD 默认值。",
  "ATM vol": "ATM 波动率",
  "25D risk reversal": "25D 风险逆转",
  "25D butterfly": "25D 蝶式",
  "10D risk reversal": "10D 风险逆转",
  "10D butterfly": "10D 蝶式",
  "Smile vs strike": "按行权价的微笑",
  "Smile vs delta": "按 Delta 的微笑",
  "Implied probability density": "隐含概率密度",
  "10D put": "10D 看跌",
  "25D put": "25D 看跌",
  "ATM (DNS)": "ATM（DNS）",
  "25D call": "25D 看涨",
  "10D call": "10D 看涨",
  "Quoted delta point (puts on the left, calls on the right)": "报价的 Delta 点（左为看跌，右为看涨）",
  "AUD/USD at expiry": "到期时的 AUD/USD",
  "Probability density": "概率密度",
  "A wing volatility is zero or negative: these quotes are inconsistent.": "某一翼的波动率为零或负数：这些报价不一致。",
  "Negative risk reversal: AUD puts are more expensive in volatility terms than AUD calls (downside skew). The implied density has a fatter left tail. No butterfly arbitrage detected on this grid.": "风险逆转为负：以波动率计，澳元看跌期权比看涨期权更贵（下行偏斜）。隐含密度的左尾更厚。在此网格上未发现蝶式套利。",
  "No butterfly arbitrage detected on this grid.": "在此网格上未发现蝶式套利。",
  "Day count and business day calculator": "计息天数与营业日计算器",
  "Interest = notional &times; rate &times; year fraction. The year fraction depends on the day count convention, and the payment date depends on the business day convention and holiday calendar. The Sydney calendar here is an illustrative 2026 list for teaching only; production systems use maintained holiday calendar data.": "利息 = 名义本金 &times; 利率 &times; 年化天数比例。年化比例取决于计息天数惯例，付款日取决于营业日惯例和节假日日历。此处的悉尼日历是仅供教学的 2026 年示意列表，生产系统应使用持续维护的节假日日历数据。",
  "Start date": "起始日",
  "Unadjusted end date": "未调整的结束日",
  "Notional (A$)": "名义本金（澳元）",
  "Rate (% p.a.)": "利率（年化 %）",
  "Business day convention": "营业日惯例",
  "Unadjusted": "不调整",
  "Following": "顺延（Following）",
  "Modified following": "修正顺延（Modified following）",
  "Preceding": "提前（Preceding）",
  "Holiday calendar": "节假日日历",
  "Weekends only": "仅周末",
  "Sydney 2026 (illustrative)": "悉尼 2026（示意）"
  };
  function tr(s) { return ZH && DICT[s] !== undefined ? DICT[s] : s; }
  function L(en, zh) { return ZH ? zh : en; }


  // ------------------------------------------------------------------ maths
  function ncdf(x) { // Abramowitz-Stegun 7.1.26 via erf, |error| < 1.5e-7
    var t = 1 / (1 + 0.3275911 * Math.abs(x) / Math.SQRT2);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x / 2);
    return x >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
  }
  function npdf(x) { return Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI); }
  function ninv(p) { // Acklam's algorithm
    var a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
    var b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
    var c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
    var d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
    var q, r, pl = 0.02425;
    if (p <= 0) return -Infinity; if (p >= 1) return Infinity;
    if (p < pl) { q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if (p > 1 - pl) { q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    q = p - 0.5; r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  // Garman-Kohlhagen (Black-Scholes with a foreign rate). S spot, K strike, T years, rd domestic (quote ccy), rf foreign (base ccy)
  function gk(S, K, T, rd, rf, v, isCall) {
    var F = S * Math.exp((rd - rf) * T), sT = v * Math.sqrt(T);
    var d1 = (Math.log(F / K) + 0.5 * v * v * T) / sT, d2 = d1 - sT;
    var dfd = Math.exp(-rd * T), dff = Math.exp(-rf * T);
    var price = isCall ? dfd * (F * ncdf(d1) - K * ncdf(d2)) : dfd * (K * ncdf(-d2) - F * ncdf(-d1));
    return {
      price: price, F: F, d1: d1, d2: d2,
      deltaS: isCall ? dff * ncdf(d1) : -dff * ncdf(-d1),
      deltaF: isCall ? ncdf(d1) : -ncdf(-d1),
      gamma: dff * npdf(d1) / (S * sT),
      vega: S * dff * npdf(d1) * Math.sqrt(T),
      theta: isCall
        ? -S * dff * npdf(d1) * v / (2 * Math.sqrt(T)) + rf * S * dff * ncdf(d1) - rd * K * dfd * ncdf(d2)
        : -S * dff * npdf(d1) * v / (2 * Math.sqrt(T)) - rf * S * dff * ncdf(-d1) + rd * K * dfd * ncdf(-d2)
    };
  }
  // Monotone cubic (Fritsch-Carlson / PCHIP) interpolator with flat extrapolation
  function pchip(xs, ys) {
    var n = xs.length, h = [], dl = [], m = new Array(n), i;
    for (i = 0; i < n - 1; i++) { h[i] = xs[i + 1] - xs[i]; dl[i] = (ys[i + 1] - ys[i]) / h[i]; }
    m[0] = dl[0]; m[n - 1] = dl[n - 2];
    for (i = 1; i < n - 1; i++) {
      if (dl[i - 1] * dl[i] <= 0) m[i] = 0;
      else { var w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1]; m[i] = (w1 + w2) / (w1 / dl[i - 1] + w2 / dl[i]); }
    }
    return function (x) {
      if (x <= xs[0]) return ys[0];
      if (x >= xs[n - 1]) return ys[n - 1];
      var k = 0; while (x > xs[k + 1]) k++;
      var t = (x - xs[k]) / h[k], t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * ys[k] + (t3 - 2 * t2 + t) * h[k] * m[k] + (-2 * t3 + 3 * t2) * ys[k + 1] + (t3 - t2) * h[k] * m[k + 1];
    };
  }
  // Natural cubic spline with flat extrapolation
  function natSpline(xs, ys) {
    var n = xs.length, i, a = ys.slice(), b = [], d = [], h = [], al = [], c = new Array(n).fill(0), l = [1], mu = [0], z = [0];
    for (i = 0; i < n - 1; i++) h[i] = xs[i + 1] - xs[i];
    for (i = 1; i < n - 1; i++) al[i] = 3 / h[i] * (a[i + 1] - a[i]) - 3 / h[i - 1] * (a[i] - a[i - 1]);
    for (i = 1; i < n - 1; i++) { l[i] = 2 * (xs[i + 1] - xs[i - 1]) - h[i - 1] * mu[i - 1]; mu[i] = h[i] / l[i]; z[i] = (al[i] - h[i - 1] * z[i - 1]) / l[i]; }
    l[n - 1] = 1; z[n - 1] = 0;
    for (var j = n - 2; j >= 0; j--) { c[j] = z[j] - mu[j] * c[j + 1]; b[j] = (a[j + 1] - a[j]) / h[j] - h[j] * (c[j + 1] + 2 * c[j]) / 3; d[j] = (c[j + 1] - c[j]) / (3 * h[j]); }
    return function (x) {
      if (x <= xs[0]) return ys[0];
      if (x >= xs[n - 1]) return ys[n - 1];
      var k = 0; while (x > xs[k + 1]) k++;
      var dx = x - xs[k];
      return a[k] + b[k] * dx + c[k] * dx * dx + d[k] * dx * dx * dx;
    };
  }
  function linear(xs, ys) {
    return function (x) {
      if (x <= xs[0]) return ys[0];
      if (x >= xs[xs.length - 1]) return ys[ys.length - 1];
      var k = 0; while (x > xs[k + 1]) k++;
      var t = (x - xs[k]) / (xs[k + 1] - xs[k]);
      return ys[k] + t * (ys[k + 1] - ys[k]);
    };
  }

  // ------------------------------------------------------------------ DOM helpers
  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) { if (k === 'class') e.className = attrs[k]; else e.setAttribute(k, attrs[k]); }
    if (html !== undefined) e.innerHTML = html;
    return e;
  }
  function fmt(x, dp) { if (!isFinite(x)) return '–'; return x.toLocaleString('en-AU', { minimumFractionDigits: dp, maximumFractionDigits: dp }); }
  var uid = 0;
  function header(w, title, help) {
    w.appendChild(el('p', { class: 'w-title' }, tr(title)));
    if (help) w.appendChild(el('p', { class: 'w-help' }, tr(help)));
  }
  function controls(w) { var c = el('div', { class: 'w-controls' }); w.appendChild(c); return c; }
  function slider(parent, o) {
    var id = 'w' + (++uid), box = el('div', { class: 'w-ctl' });
    var lab = el('label', { for: id }, '<span>' + tr(o.label) + '</span>');
    var out = el('output'); lab.appendChild(out);
    var inp = el('input', { type: 'range', id: id, min: o.min, max: o.max, step: o.step, value: o.value });
    box.appendChild(lab); box.appendChild(inp); parent.appendChild(box);
    function show() { out.textContent = o.fmt ? o.fmt(+inp.value) : inp.value; }
    inp.addEventListener('input', function () { show(); if (o.on) o.on(); });
    show();
    return { get v() { return +inp.value; }, set v(x) { inp.value = x; show(); }, input: inp };
  }
  function select(parent, o) {
    var id = 'w' + (++uid), box = el('div', { class: 'w-ctl' });
    box.appendChild(el('label', { for: id }, '<span>' + tr(o.label) + '</span>'));
    var s = el('select', { id: id });
    o.options.forEach(function (op) { var e = el('option', { value: op[0] }, tr(op[1])); if (op[0] === o.value) e.selected = true; s.appendChild(e); });
    box.appendChild(s); parent.appendChild(box);
    s.addEventListener('change', function () { if (o.on) o.on(); });
    return { get v() { return s.value; }, input: s };
  }
  function numberBox(parent, o) {
    var id = 'w' + (++uid), box = el('div', { class: 'w-ctl' });
    box.appendChild(el('label', { for: id }, '<span>' + tr(o.label) + '</span>'));
    var s = el('input', { id: id, type: o.type || 'number', value: o.value });
    if (o.step) s.setAttribute('step', o.step);
    box.appendChild(s); parent.appendChild(box);
    s.addEventListener('input', function () { if (o.on) o.on(); });
    return { get v() { return o.type === 'date' ? s.value : +s.value; }, input: s };
  }
  function stats(w) { var s = el('div', { class: 'w-out' }); w.appendChild(s); return s; }
  function setStats(box, list) {
    box.innerHTML = list.map(function (x) { return '<div class="w-stat"><span>' + tr(x[0]) + '</span><b>' + x[1] + '</b></div>'; }).join('');
  }
  function tabs(w, names, on) {
    var t = el('div', { class: 'w-tabs' }), cur = 0, btns = [];
    names.forEach(function (n, i) {
      var b = el('button', { type: 'button' }, tr(n));
      b.addEventListener('click', function () { cur = i; btns.forEach(function (x, j) { x.classList.toggle('on', j === i); }); on(); });
      btns.push(b); t.appendChild(b);
    });
    btns[0].classList.add('on'); w.appendChild(t);
    return { get i() { return cur; } };
  }
  function legend(w, items) {
    var l = el('div', { class: 'w-legend' });
    l.innerHTML = items.map(function (x) { return '<span><i style="background:var(--' + x[0] + ')"></i>' + tr(x[1]) + '</span>'; }).join('');
    w.appendChild(l); return l;
  }

  // ------------------------------------------------------------------ SVG chart
  function niceTicks(lo, hi, n) {
    var span = hi - lo; if (span <= 0) { span = Math.abs(hi) || 1; lo -= span / 2; hi += span / 2; span = hi - lo; }
    var step = Math.pow(10, Math.floor(Math.log10(span / n))), err = span / n / step;
    if (err >= 7.5) step *= 10; else if (err >= 3.5) step *= 5; else if (err >= 1.5) step *= 2;
    var t = [], s = Math.ceil(lo / step - 1e-9) * step;
    for (var x = s; x <= hi + step * 1e-6; x += step) t.push(+x.toFixed(10));
    return t;
  }
  function chart(holder, o) {
    var W = o.w || 660, H = o.h || 300, L = 58, R = 16, T = 14, B = 42;
    var xs = o.x, ys = o.y;
    if (!ys) {
      var lo = Infinity, hi = -Infinity;
      o.series.forEach(function (s) { s.pts.forEach(function (p) { if (isFinite(p[1])) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); } }); });
      (o.points || []).forEach(function (p) { lo = Math.min(lo, p.y); hi = Math.max(hi, p.y); });
      var pad = (hi - lo) * 0.08 || Math.abs(hi) * 0.05 || 1; ys = [lo - pad, hi + pad];
      if (o.yMin !== undefined) ys[0] = Math.min(ys[0], o.yMin);
    }
    function X(x) { return L + (x - xs[0]) / (xs[1] - xs[0]) * (W - L - R); }
    function Y(y) { return T + (1 - (y - ys[0]) / (ys[1] - ys[0])) * (H - T - B); }
    var s = ['<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + (o.aria || 'chart') + '">'];
    var xt = niceTicks(xs[0], xs[1], o.xn || 7), yt = niceTicks(ys[0], ys[1], 5);
    yt.forEach(function (t) { if (t < ys[0] || t > ys[1]) return; s.push('<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(t) + '" y2="' + Y(t) + '"/><text class="tick" x="' + (L - 6) + '" y="' + (Y(t) + 4) + '" text-anchor="end">' + (o.yf ? o.yf(t) : t) + '</text>'); });
    xt.forEach(function (t) { if (t < xs[0] || t > xs[1]) return; s.push('<line class="grid" y1="' + T + '" y2="' + (H - B) + '" x1="' + X(t) + '" x2="' + X(t) + '"/><text class="tick" y="' + (H - B + 16) + '" x="' + X(t) + '" text-anchor="middle">' + (o.xf ? o.xf(t) : t) + '</text>'); });
    s.push('<line class="axis" x1="' + L + '" x2="' + (W - R) + '" y1="' + (H - B) + '" y2="' + (H - B) + '"/><line class="axis" x1="' + L + '" x2="' + L + '" y1="' + T + '" y2="' + (H - B) + '"/>');
    if (o.zero && ys[0] < 0 && ys[1] > 0) s.push('<line class="axis" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(0) + '" y2="' + Y(0) + '"/>');
    if (o.xl) s.push('<text class="lbl-s muted" x="' + ((L + W - R) / 2) + '" y="' + (H - 6) + '" text-anchor="middle">' + tr(o.xl) + '</text>');
    if (o.yl) s.push('<text class="lbl-s muted" transform="translate(13,' + ((T + H - B) / 2) + ') rotate(-90)" text-anchor="middle">' + tr(o.yl) + '</text>');
    (o.vlines || []).forEach(function (v) { if (v.x < xs[0] || v.x > xs[1]) return; s.push('<line class="axis dash" x1="' + X(v.x) + '" x2="' + X(v.x) + '" y1="' + T + '" y2="' + (H - B) + '"/>' + (v.label ? '<text class="tick" x="' + (X(v.x) + 4) + '" y="' + (T + 11) + '">' + tr(v.label) + '</text>' : '')); });
    s.push('<clipPath id="clip' + (++uid) + '"><rect x="' + L + '" y="' + T + '" width="' + (W - L - R) + '" height="' + (H - T - B) + '"/></clipPath><g clip-path="url(#clip' + uid + ')">');
    o.series.forEach(function (ser) {
      var d = '', pen = false;
      ser.pts.forEach(function (p) { if (!isFinite(p[1])) { pen = false; return; } d += (pen ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); pen = true; });
      s.push('<path class="' + ser.cls + (ser.dash ? ' dash' : '') + '" d="' + d + '"' + (ser.op ? ' opacity="' + ser.op + '"' : '') + (ser.sw ? ' style="stroke-width:' + ser.sw + '"' : '') + '/>');
    });
    s.push('</g>');
    (o.points || []).forEach(function (p) {
      s.push('<circle cx="' + X(p.x) + '" cy="' + Y(p.y) + '" r="' + (p.r || 4.5) + '" class="' + (p.cls || 'f1') + '"/>');
      if (p.label) s.push('<text class="lbl-s" x="' + (X(p.x) + (p.dx || 7)) + '" y="' + (Y(p.y) + (p.dy || -7)) + '">' + tr(p.label) + '</text>');
    });
    s.push('</svg>');
    holder.innerHTML = s.join('');
  }
  function chartBox(w) { var c = el('div', { class: 'w-chart' }); w.appendChild(c); return c; }
  function range(a, b, n) { var r = []; for (var i = 0; i <= n; i++) r.push(a + (b - a) * i / n); return r; }

  var W = {};

  // ================================================================== 1. bond price vs yield
  W['bond-price'] = function (w) {
    header(w, 'Bond price versus yield', 'A fixed-coupon bond priced on a coupon date (no accrued interest). Move the yield and watch the price move the other way while the coupon stays fixed. The dashed line is the duration (straight-line) estimate; the gap between it and the curve is convexity.');
    var c = controls(w), upd = function () { draw(); };
    var cpn = slider(c, { label: 'Coupon rate', min: 0, max: 10, step: 0.25, value: 5, fmt: function (x) { return fmt(x, 2) + '%'; }, on: upd });
    var mat = slider(c, { label: 'Years to maturity', min: 1, max: 30, step: 1, value: 3, fmt: function (x) { return x + L(' y', ' 年'); }, on: upd });
    var yld = slider(c, { label: 'Market yield', min: 0, max: 12, step: 0.05, value: 6, fmt: function (x) { return fmt(x, 2) + '%'; }, on: upd });
    var frq = select(c, { label: 'Coupon frequency', options: [['1', 'Annual'], ['2', 'Semi-annual (AGS style)']], value: '1', on: upd });
    var st = stats(w), ch = chartBox(w);
    legend(w, [['s1', 'Price (exact)'], ['s2', 'Duration estimate at current yield']]);
    var note = el('p', { class: 'w-note' }); w.appendChild(note);
    function price(cr, y, n, f) {
      var p = 0, cf = 100 * cr / f, N = Math.round(n * f), mac = 0, conv = 0, i, d;
      for (i = 1; i <= N; i++) { d = Math.pow(1 + y / f, -i); var v = (cf + (i === N ? 100 : 0)) * d; p += v; mac += (i / f) * v; conv += (i / f) * ((i + 1) / f) * v / Math.pow(1 + y / f, 2); }
      return { p: p, mac: mac / p, mod: mac / p / (1 + y / f), conv: conv / p };
    }
    function draw() {
      var cr = cpn.v / 100, y = yld.v / 100, n = mat.v, f = +frq.v, r = price(cr, y, n, f), par = price(cr, cr, n, f).p;
      setStats(st, [['Price per 100 face', fmt(r.p, 4)], ['Change vs coupon-yield price', (r.p - par >= 0 ? '+' : '') + fmt(r.p - par, 4)], ['Macaulay duration', fmt(r.mac, 3) + L(' y', ' 年')], ['Modified duration', fmt(r.mod, 3)], ['DV01 per 100 face', fmt(r.mod * r.p * 1e-4, 4)], ['DV01 per A$1m face', 'A$' + fmt(r.mod * r.p * 1e-4 * 1e4, 0)], ['Convexity', fmt(r.conv, 2)]]);
      var pts = range(0, 0.12, 120).map(function (yy) { return [yy * 100, price(cr, yy, n, f).p]; });
      var tan = range(0, 0.12, 2).map(function (yy) { return [yy * 100, r.p * (1 - r.mod * (yy - y))]; });
      chart(ch, { x: [0, 12], series: [{ pts: pts, cls: 's1' }, { pts: tan, cls: 's2', dash: true, sw: 1.6 }], points: [{ x: y * 100, y: r.p, label: fmt(r.p, 2) }], xl: 'Yield (% p.a.)', yl: 'Price per 100', xf: function (t) { return t + '%'; }, aria: 'Bond price against yield' });
      note.textContent = tr(Math.abs(y - cr) < 1e-9 ? 'Yield equals coupon, so the bond prices at par (100).' : (y > cr ? 'Yield is above the coupon, so the bond trades at a discount (below 100): buyers need a lower price to earn the higher market yield.' : 'Yield is below the coupon, so the bond trades at a premium (above 100).'));
    }
    draw();
  };

  // ================================================================== 2. FRN rate shock
  W['frn-shock'] = function (w) {
    header(w, 'FRN price after a rate shock', 'A quarterly floating-rate note paying 3-month BBSW + a quoted margin. The current coupon was fixed at the last reset. Shock BBSW part-way through the period, or widen the credit spread, and compare with a fixed-rate bond of the same maturity. Simplified: flat forward curve, 91-day current period, ACT/365.');
    var c = controls(w), upd = function () { draw(); };
    var qm = slider(c, { label: 'Quoted margin over BBSW', min: 0, max: 300, step: 5, value: 100, fmt: function (x) { return x + ' bp'; }, on: upd });
    var r0 = slider(c, { label: 'BBSW at last reset', min: 0, max: 10, step: 0.05, value: 4, fmt: function (x) { return fmt(x, 2) + '%'; }, on: upd });
    var r1 = slider(c, { label: 'BBSW now (after shock)', min: 0, max: 10, step: 0.05, value: 5, fmt: function (x) { return fmt(x, 2) + '%'; }, on: upd });
    var dd = slider(c, { label: 'Days since last reset', min: 0, max: 90, step: 1, value: 45, fmt: function (x) { return x + L(' of 91', ' / 91'); }, on: upd });
    var dm = slider(c, { label: 'Change in credit spread', min: -100, max: 300, step: 5, value: 0, fmt: function (x) { return (x > 0 ? '+' : '') + x + ' bp'; }, on: upd });
    var yrs = slider(c, { label: 'Years to maturity', min: 0.5, max: 10, step: 0.25, value: 3, fmt: function (x) { return x + L(' y', ' 年'); }, on: upd });
    var st = stats(w), tb = tabs(w, ['Price vs BBSW shock', 'Price vs credit spread change'], upd), ch = chartBox(w);
    legend(w, [['s1', 'FRN clean price'], ['s2', 'Fixed-rate bond clean price']]);
    var steps = el('div', { class: 'w-steps' }); w.appendChild(steps);
    function value(rNow, dmChg, fixed) {
      var m = qm.v / 1e4, a = r0.v / 100, d = dd.v, rem = 91 - d, disc = rNow + m + dmChg;
      var nFut = Math.max(0, Math.round(yrs.v * 4) - 1);
      var cpnNow = 100 * (a + m) * 91 / 365;
      var df = 1 / (1 + disc * rem / 365), v = cpnNow * df;
      for (var i = 0; i < nFut; i++) { df /= (1 + disc * 0.25); v += 100 * ((fixed ? a : rNow) + m) * 0.25 * df; }
      v += 100 * df;
      var ai = 100 * (a + m) * d / 365;
      return { dirty: v, ai: ai, clean: v - ai, cpnNow: cpnNow, df1: 1 / (1 + disc * rem / 365), rem: rem, disc: disc };
    }
    function draw() {
      var rNow = r1.v / 100, dmc = dm.v / 1e4;
      var fr = value(rNow, dmc, false), fx = value(rNow, dmc, true), base = value(r0.v / 100, 0, false), fbase = value(r0.v / 100, 0, true);
      setStats(st, [['FRN dirty price', fmt(fr.dirty, 4)], ['Accrued interest', fmt(fr.ai, 4)], ['FRN clean price', fmt(fr.clean, 4)], ['FRN change vs no shock', (fr.clean - base.clean >= 0 ? '+' : '') + fmt(fr.clean - base.clean, 4)], ['Fixed bond clean price', fmt(fx.clean, 4)], ['Fixed bond change', (fx.clean - fbase.clean >= 0 ? '+' : '') + fmt(fx.clean - fbase.clean, 4)]]);
      var pts1, pts2, xl;
      if (tb.i === 0) {
        pts1 = range(-200, 200, 80).map(function (b) { return [b, value(r0.v / 100 + b / 1e4, dmc, false).clean]; });
        pts2 = range(-200, 200, 80).map(function (b) { return [b, value(r0.v / 100 + b / 1e4, dmc, true).clean]; });
        xl = L('BBSW shock since last reset (bp), spread change held at ' + dm.v + ' bp', '自上次重置以来的 BBSW 冲击（基点），信用利差变化固定为 ' + dm.v + ' 基点');
        chart(ch, { x: [-200, 200], series: [{ pts: pts1, cls: 's1' }, { pts: pts2, cls: 's2' }], points: [{ x: (r1.v - r0.v) * 100, y: fr.clean, cls: 'f1' }, { x: (r1.v - r0.v) * 100, y: fx.clean, cls: 'f2' }], xl: xl, yl: 'Clean price per 100', aria: 'FRN and fixed bond price against rate shock' });
      } else {
        pts1 = range(-100, 300, 80).map(function (b) { return [b, value(rNow, b / 1e4, false).clean]; });
        pts2 = range(-100, 300, 80).map(function (b) { return [b, value(rNow, b / 1e4, true).clean]; });
        chart(ch, { x: [-100, 300], series: [{ pts: pts1, cls: 's1' }, { pts: pts2, cls: 's2' }], points: [{ x: dm.v, y: fr.clean, cls: 'f1' }, { x: dm.v, y: fx.clean, cls: 'f2' }], xl: L('Change in credit spread (bp), BBSW held at ' + fmt(r1.v, 2) + '%', '信用利差变化（基点），BBSW 固定为 ' + fmt(r1.v, 2) + '%'), yl: 'Clean price per 100', aria: 'FRN and fixed bond price against spread change' });
      }
      steps.innerHTML = L('<p><b>Steps (FRN):</b> current coupon = 100 &times; (', '<p><b>步骤（浮息债）：</b>本期票息 = 100 &times; (') + fmt(r0.v, 2) + '% + ' + fmt(qm.v / 100, 2) + '%) &times; 91/365 = ' + fmt(fr.cpnNow, 4) + L(', already fixed.</p>', '，已经确定。</p>') +
        L('<p>Discount rate = BBSW now + margin + spread change = ', '<p>贴现率 = 当前 BBSW + 利差 + 信用利差变化 = ') + fmt(fr.disc * 100, 3) + L('%. Discount factor to the next reset (' + fr.rem + ' days) = 1 / (1 + ', '%。到下次重置日（' + fr.rem + ' 天）的贴现因子 = 1 / (1 + ') + fmt(fr.disc * 100, 3) + '% &times; ' + fr.rem + '/365) = ' + fmt(fr.df1, 6) + '.</p>' +
        L('<p>After the next reset the FRN coupon resets to the new BBSW, so when the spread is unchanged the rest of the note is worth par at that date. Only the already-fixed coupon is off-market, which is why the rate sensitivity is small. A spread change has no such reset, so it hits every remaining period.</p>', '<p>下次重置后，浮息债票息会按新的 BBSW 重新确定；只要信用利差不变，债券剩余部分在那一天就值面值。只有已经确定的本期票息偏离市场，所以利率敏感度很小。信用利差变化没有这种重置机制，会影响剩余的每一期。</p>');
    }
    draw();
  };

  // ================================================================== 3. option premium
  W['option-premium'] = function (w) {
    header(w, 'Option premium: Garman-Kohlhagen (FX Black-Scholes)', 'An AUD/USD option: AUD is the base currency, USD the quote currency, premium shown in USD pips (0.0001 USD per AUD). Change volatility, strike and time and watch the premium and the Greeks. Defaults match the worked example in the text.');
    var c = controls(w), upd = function () { draw(); };
    var typ = select(c, { label: 'Option type', options: [['c', 'AUD call / USD put'], ['p', 'AUD put / USD call']], value: 'c', on: upd });
    var S = slider(c, { label: 'Spot AUD/USD', min: 0.55, max: 0.75, step: 0.0005, value: 0.65, fmt: function (x) { return fmt(x, 4); }, on: upd });
    var K = slider(c, { label: 'Strike', min: 0.55, max: 0.75, step: 0.0001, value: 0.6503, fmt: function (x) { return fmt(x, 4); }, on: upd });
    var V = slider(c, { label: 'Implied volatility', min: 1, max: 40, step: 0.05, value: 9.5, fmt: function (x) { return fmt(x, 2) + '%'; }, on: upd });
    var D = slider(c, { label: 'Days to expiry', min: 1, max: 730, step: 1, value: 91, fmt: function (x) { return x + L(' d', ' 天'); }, on: upd });
    var RD = slider(c, { label: 'USD rate (quote ccy)', min: 0, max: 8, step: 0.05, value: 4.3, fmt: function (x) { return fmt(x, 2) + '%'; }, on: upd });
    var RF = slider(c, { label: 'AUD rate (base ccy)', min: 0, max: 8, step: 0.05, value: 4.1, fmt: function (x) { return fmt(x, 2) + '%'; }, on: upd });
    var st = stats(w), tb = tabs(w, ['Value vs spot', 'Premium vs volatility', 'Premium vs strike'], upd), ch = chartBox(w);
    var lg = el('div'); w.appendChild(lg);
    var note = el('p', { class: 'w-note' }); w.appendChild(note);
    function draw() {
      var isC = typ.v === 'c', T = D.v / 365, v = V.v / 100, rd = RD.v / 100, rf = RF.v / 100, N = 10e6;
      var r = gk(S.v, K.v, T, rd, rf, v, isC);
      setStats(st, [['Forward', fmt(r.F, 5)], ['Premium (USD pips)', fmt(r.price * 1e4, 1)], ['Premium % of AUD notional', fmt(r.price / S.v * 100, 3) + '%'], ['Premium on A$10m (USD)', '$' + fmt(r.price * N, 0)], ['Spot delta', fmt(r.deltaS * 100, 1) + '%'], ['Forward delta', fmt(r.deltaF * 100, 1) + '%'], ['Vega per 1 vol pt (USD on A$10m)', '$' + fmt(r.vega * 0.01 * N, 0)], ['Theta per day (USD on A$10m)', '$' + fmt(r.theta / 365 * N, 0)], ['Gamma: delta change per 1 big figure', fmt(r.gamma * 0.01 * 100, 2) + '%']]);
      if (tb.i === 0) {
        var xs = [S.v * 0.85, S.v * 1.15];
        var pts = range(xs[0], xs[1], 100).map(function (s) { return [s, gk(s, K.v, T, rd, rf, v, isC).price * 1e4]; });
        var pay = range(xs[0], xs[1], 100).map(function (s) { return [s, Math.max(isC ? s - K.v : K.v - s, 0) * 1e4]; });
        chart(ch, { x: xs, y: undefined, series: [{ pts: pay, cls: 's2', dash: true }, { pts: pts, cls: 's1' }], points: [{ x: S.v, y: r.price * 1e4, label: fmt(r.price * 1e4, 0) + L(' pips', ' 点') }], vlines: [{ x: K.v, label: 'strike' }], xl: 'Spot AUD/USD', yl: 'Value (USD pips)', xf: function (t) { return t.toFixed(2); }, aria: 'Option value against spot' });
        lg.innerHTML = tr('<div class="w-legend"><span><i style="background:var(--s1)"></i>Value today</span><span><i style="background:var(--s2)"></i>Payoff at expiry</span></div>');
      } else if (tb.i === 1) {
        var pv = range(0.01, 0.4, 80).map(function (vv) { return [vv * 100, gk(S.v, K.v, T, rd, rf, vv, isC).price * 1e4]; });
        chart(ch, { x: [1, 40], series: [{ pts: pv, cls: 's1' }], points: [{ x: V.v, y: r.price * 1e4, label: fmt(r.price * 1e4, 0) }], xl: 'Implied volatility (%)', yl: 'Premium (USD pips)', aria: 'Premium against volatility' });
        lg.innerHTML = tr('<div class="w-legend"><span><i style="background:var(--s1)"></i>Premium: rises almost linearly with volatility near the money</span></div>');
      } else {
        var pk = range(0.55, 0.75, 100).map(function (kk) { return [kk, gk(S.v, kk, T, rd, rf, v, isC).price * 1e4]; });
        chart(ch, { x: [0.55, 0.75], series: [{ pts: pk, cls: 's1' }], points: [{ x: K.v, y: r.price * 1e4, label: fmt(r.price * 1e4, 0) }], vlines: [{ x: r.F, label: 'forward' }], xl: 'Strike', yl: 'Premium (USD pips)', xf: function (t) { return t.toFixed(2); }, aria: 'Premium against strike' });
        lg.innerHTML = tr('<div class="w-legend"><span><i style="background:var(--s1)"></i>Premium at a single volatility. Out-of-the-money strikes are cheaper.</span></div>');
      }
      note.innerHTML = 'd1 = ' + fmt(r.d1, 4) + ', d2 = ' + fmt(r.d2, 4) + '. ' + (Math.abs(K.v - r.F) < 0.0003 ? tr('The strike is at the forward (ATMF): call and put premiums are equal.') : '');
    }
    draw();
  };

  // ================================================================== 4. square root of time
  W['sqrt-time'] = function (w) {
    header(w, 'Square-root-of-time volatility scaling', 'If daily returns are independent with the same variance, variances add over time, so volatility grows with the square root of the horizon, not linearly. The fan shows simulated paths with the &plusmn;1 standard deviation envelope.');
    var c = controls(w), upd = function () { draw(); };
    var V = slider(c, { label: 'Annual volatility', min: 1, max: 60, step: 0.5, value: 9.5, fmt: function (x) { return fmt(x, 1) + '%'; }, on: upd });
    var H = slider(c, { label: 'Horizon (trading days)', min: 1, max: 252, step: 1, value: 10, fmt: function (x) { return x + L(' d', ' 天'); }, on: upd });
    var NY = select(c, { label: 'Trading days per year', options: [['252', '252 (common)'], ['260', '260 (weekdays)'], ['365', '365 (calendar)']], value: '252', on: upd });
    var S = slider(c, { label: 'Price level (e.g. AUD/USD)', min: 0.1, max: 200, step: 0.05, value: 0.65, fmt: function (x) { return fmt(x, 2); }, on: upd });
    var st = stats(w), tb = tabs(w, ['Volatility vs horizon', 'Simulated paths'], upd), ch = chartBox(w);
    var lg = el('div'); w.appendChild(lg);
    var steps = el('div', { class: 'w-steps' }); w.appendChild(steps);
    var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    function gauss() { var u = rnd() || 1e-9, v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
    var btn = el('button', { type: 'button', class: 'toolbtn' }, tr('Re-run simulation')); btn.addEventListener('click', function () { seed = Math.floor(Math.random() * 1e6) + 1; draw(); });
    w.appendChild(btn);
    function draw() {
      var n = +NY.v, sa = V.v / 100, sd = sa / Math.sqrt(n), h = H.v, sh = sd * Math.sqrt(h);
      setStats(st, [['Daily volatility', fmt(sd * 100, 3) + '%'], ['Horizon volatility', fmt(sh * 100, 3) + '%'], ['1 s.d. move (price units)', fmt(S.v * sh, 4)], ['99% one-tail move (2.326 s.d.)', fmt(S.v * sh * 2.326, 4)], ['Wrong linear scaling', fmt(sd * h * 100, 2) + '%']]);
      steps.innerHTML = L('<p>Daily vol = ', '<p>日波动率 = ') + fmt(sa * 100, 2) + '% / &radic;' + n + ' = ' + fmt(sa * 100, 2) + '% / ' + fmt(Math.sqrt(n), 3) + ' = ' + fmt(sd * 100, 4) + '%.</p><p>' + h + L('-day vol = ', ' 日波动率 = ') + fmt(sd * 100, 4) + '% &times; &radic;' + h + ' = ' + fmt(sd * 100, 4) + '% &times; ' + fmt(Math.sqrt(h), 4) + ' = ' + fmt(sh * 100, 4) + '%.</p>';
      if (tb.i === 0) {
        var p1 = range(1, 252, 120).map(function (d) { return [d, sd * Math.sqrt(d) * 100]; });
        var p2 = range(1, 252, 120).map(function (d) { return [d, sd * d * 100]; });
        chart(ch, { x: [0, 252], y: [0, Math.max(sa * 100 * 1.4, sd * Math.sqrt(252) * 100 * 1.2)], series: [{ pts: p1, cls: 's1' }, { pts: p2, cls: 's2', dash: true }], points: [{ x: h, y: sh * 100, label: fmt(sh * 100, 2) + '%' }], xl: 'Horizon (trading days)', yl: 'Volatility over horizon (%)', aria: 'Volatility against horizon' });
        lg.innerHTML = tr('<div class="w-legend"><span><i style="background:var(--s1)"></i>&radic;time scaling (correct under independence)</span><span><i style="background:var(--s2)"></i>Linear scaling (wrong)</span></div>');
      } else {
        seed = seed || 7; var s0 = seed, series = [];
        for (var k = 0; k < 40; k++) { var x = 0, pts = [[0, 0]]; for (var d = 1; d <= h; d++) { x += sd * gauss(); pts.push([d, x * 100]); } series.push({ pts: pts, cls: 's1', op: 0.28, sw: 1.2 }); }
        seed = s0;
        var up = range(0, h, 60).map(function (d) { return [d, sd * Math.sqrt(d) * 100]; }), dn = up.map(function (p) { return [p[0], -p[1]]; });
        series.push({ pts: up, cls: 's2', sw: 2.4 }); series.push({ pts: dn, cls: 's2', sw: 2.4 });
        var lim = sd * Math.sqrt(h) * 100 * 3;
        chart(ch, { x: [0, Math.max(h, 2)], y: [-lim, lim], series: series, zero: true, xl: 'Trading days', yl: 'Cumulative return (%)', aria: 'Simulated return paths' });
        lg.innerHTML = tr('<div class="w-legend"><span><i style="background:var(--s1)"></i>40 simulated paths</span><span><i style="background:var(--s2)"></i>&plusmn;1 s.d. envelope = daily vol &times; &radic;days</span></div>');
      }
    }
    draw();
  };

  // ================================================================== 5. delta to strike
  function strikeFromDelta(o) { // o: S,T,rd,rf,v,delta(abs, 0-1),isCall,conv
    var F = o.S * Math.exp((o.rd - o.rf) * o.T), sT = o.v * Math.sqrt(o.T), dff = Math.exp(-o.rf * o.T), D = o.delta;
    function Kd1(d1) { return F * Math.exp(-d1 * sT + 0.5 * o.v * o.v * o.T); }
    if (o.conv === 'spot' || o.conv === 'fwd') {
      var target = o.conv === 'spot' ? D / dff : D;
      if (target >= 1) return { err: L('Delta too large for this convention.', '在此惯例下 Delta 过大。') };
      var d1 = o.isCall ? ninv(target) : -ninv(target);
      return { K: Kd1(d1), F: F, d1: d1, target: target };
    }
    // premium-adjusted: delta = (K/F) N(d2) [x dff for spot]; solve numerically
    var scale = o.conv === 'pa-spot' ? dff : 1;
    function pad(K) { var d1 = (Math.log(F / K) + 0.5 * o.v * o.v * o.T) / sT, d2 = d1 - sT; return o.isCall ? scale * K / F * ncdf(d2) : scale * K / F * ncdf(-d2); }
    var lo, hi, i, K;
    if (o.isCall) {
      var best = 0, kb = F; for (i = -400; i <= 400; i++) { K = F * Math.exp(i / 100 * sT); var p = pad(K); if (p > best) { best = p; kb = K; } }
      if (D > best) return { err: L('No call strike has a premium-adjusted delta that high (maximum ' + (best * 100).toFixed(1) + '%).', '没有任何看涨行权价的期权费调整 Delta 能达到该值（最大为 ' + (best * 100).toFixed(1) + '%）。') };
      lo = kb; hi = F * Math.exp(8 * sT);
      for (i = 0; i < 100; i++) { K = (lo + hi) / 2; if (pad(K) > D) lo = K; else hi = K; }
    } else {
      lo = F * Math.exp(-8 * sT); hi = F * Math.exp(8 * sT);
      for (i = 0; i < 100; i++) { K = (lo + hi) / 2; if (pad(K) < D) lo = K; else hi = K; }
    }
    K = (lo + hi) / 2;
    return { K: K, F: F, d1: (Math.log(F / K) + 0.5 * o.v * o.v * o.T) / sT, target: D, pa: true };
  }
  W['delta-strike'] = function (w) {
    header(w, 'Convert a delta to a strike', 'FX option markets quote volatility by delta (for example 25-delta), not by strike. To price or risk-manage an option you must convert the delta back to a strike. The answer depends on the delta convention.');
    var c = controls(w), upd = function () { draw(); };
    var typ = select(c, { label: 'Option', options: [['c', 'Call on base currency'], ['p', 'Put on base currency']], value: 'c', on: upd });
    var conv = select(c, { label: 'Delta convention', options: [['spot', 'Spot delta'], ['fwd', 'Forward delta'], ['pa-spot', 'Premium-adjusted spot delta'], ['pa-fwd', 'Premium-adjusted forward delta']], value: 'spot', on: upd });
    var Dl = slider(c, { label: 'Delta (absolute)', min: 5, max: 50, step: 1, value: 25, fmt: function (x) { return x + 'D'; }, on: upd });
    var V = slider(c, { label: 'Volatility at that delta', min: 1, max: 40, step: 0.05, value: 9.15, fmt: function (x) { return fmt(x, 2) + '%'; }, on: upd });
    var S = slider(c, { label: 'Spot', min: 0.55, max: 0.75, step: 0.0005, value: 0.65, fmt: function (x) { return fmt(x, 4); }, on: upd });
    var Dy = slider(c, { label: 'Days to expiry', min: 7, max: 730, step: 1, value: 91, fmt: function (x) { return x + L(' d', ' 天'); }, on: upd });
    var RD = slider(c, { label: 'Quote-ccy rate (USD)', min: 0, max: 8, step: 0.05, value: 4.3, fmt: function (x) { return fmt(x, 2) + '%'; }, on: upd });
    var RF = slider(c, { label: 'Base-ccy rate (AUD)', min: 0, max: 8, step: 0.05, value: 4.1, fmt: function (x) { return fmt(x, 2) + '%'; }, on: upd });
    var st = stats(w), steps = el('div', { class: 'w-steps' }); w.appendChild(steps);
    function draw() {
      var isC = typ.v === 'c', T = Dy.v / 365, v = V.v / 100, rd = RD.v / 100, rf = RF.v / 100;
      var r = strikeFromDelta({ S: S.v, T: T, rd: rd, rf: rf, v: v, delta: Dl.v / 100, isCall: isC, conv: conv.v });
      if (r.err) { setStats(st, [['Strike', '–']]); steps.innerHTML = '<p class="w-note alert">' + r.err + '</p>'; return; }
      var g = gk(S.v, r.K, T, rd, rf, v, isC);
      setStats(st, [['Forward', fmt(r.F, 5)], ['Strike', fmt(r.K, 5)], ['Moneyness K/F', fmt(r.K / r.F, 4)], ['Premium (quote-ccy pips)', fmt(g.price * 1e4, 1)], ['Check: spot delta', fmt(g.deltaS * 100, 2) + '%'], ['Check: forward delta', fmt(g.deltaF * 100, 2) + '%']]);
      var sT = v * Math.sqrt(T), s = '';
      s += '<p>&sigma;&radic;T = ' + fmt(v * 100, 2) + '% &times; &radic;(' + Dy.v + '/365) = ' + fmt(sT, 5) + L('. Forward F = S &times; e<sup>', '。远期 F = S &times; e<sup>') + '(r<sub>USD</sub> &minus; r<sub>AUD</sub>)T</sup> = ' + fmt(r.F, 5) + '.</p>';
      if (!r.pa) {
        s += '<p>' + (conv.v === 'spot' ? L('Spot delta', '即期 Delta') + ' = e<sup>&minus;r<sub>AUD</sub>T</sup> &times; N(' + (isC ? 'd1' : '&minus;d1') + L('), so N(', ')，因此 N(') + (isC ? 'd1' : '&minus;d1') + ') = ' + fmt(Dl.v / 100, 2) + ' / ' + fmt(Math.exp(-rf * T), 5) + ' = ' + fmt(r.target, 5) : L('Forward delta', '远期 Delta') + ' = N(' + (isC ? 'd1' : '&minus;d1') + ') = ' + fmt(r.target, 4)) + '.</p>';
        s += L('<p>So d1 = ', '<p>因此 d1 = ') + (isC ? '' : '&minus;') + 'N<sup>&minus;1</sup>(' + fmt(r.target, 5) + ') = ' + fmt(r.d1, 5) + '.</p>';
        s += L('<p>Invert d1 = [ln(F/K) + &frac12;&sigma;&sup2;T] / &sigma;&radic;T: ', '<p>由 d1 = [ln(F/K) + &frac12;&sigma;&sup2;T] / &sigma;&radic;T 反解：') + 'K = F &times; exp(&minus;d1 &times; &sigma;&radic;T + &frac12;&sigma;&sup2;T) = ' + fmt(r.F, 5) + ' &times; exp(' + fmt(-r.d1 * sT + 0.5 * v * v * T, 5) + ') = <b>' + fmt(r.K, 5) + '</b>.</p>';
      } else {
        s += L('<p>Premium-adjusted delta subtracts the premium (paid in the base currency) from the hedge: &Delta; = ', '<p>期权费调整 Delta 从对冲量中扣除以基础货币支付的期权费：&Delta; = ') + (conv.v === 'pa-spot' ? 'e<sup>&minus;r<sub>f</sub>T</sup> &times; ' : '') + '(K/F) &times; N(' + (isC ? 'd2' : '&minus;d2') + L('). There is no closed form, so the strike is found numerically (bisection). Result: K = <b>', ')。该式没有解析解，因此用数值方法（二分法）求行权价。结果：K = <b>') + fmt(r.K, 5) + L('</b>. Compare with the unadjusted convention: the premium-adjusted ' + (isC ? 'call strike is lower' : 'put strike is lower') + '.</p>', '</b>。与未调整惯例相比，期权费调整后的' + (isC ? '看涨' : '看跌') + '行权价更低。</p>');
      }
      s += L('<p>AUD/USD premium is normally paid in USD (the quote currency), so the market uses unadjusted delta; spot delta for tenors up to 1 year and forward delta beyond. Pairs whose premium is paid in the base currency (USD/JPY is the classic case) use premium-adjusted delta.</p>', '<p>AUD/USD 的期权费通常以美元（报价货币）支付，因此市场使用未调整的 Delta：1 年及以内用即期 Delta，1 年以上用远期 Delta。期权费以基础货币支付的货币对（典型如 USD/JPY）使用期权费调整 Delta。</p>');
      steps.innerHTML = s;
    }
    draw();
  };

  // ================================================================== 6. yield curve with pillars
  W['yield-curve'] = function (w) {
    header(w, 'Yield curve: pillars and interpolation', 'Pillars are the tenors where the curve is pinned by market quotes. Everything between them comes from the interpolation method. Bump one pillar and see how far the change spreads, and look at the forward rates, which expose kinks the zero curve hides. Rates are continuously compounded zero rates; numbers are illustrative.');
    var tenors = [0.25, 0.5, 1, 2, 3, 5, 7, 10, 15, 20, 30];
    var labels = ['3M', '6M', '1Y', '2Y', '3Y', '5Y', '7Y', '10Y', '15Y', '20Y', '30Y'];
    var base = [3.85, 3.82, 3.74, 3.62, 3.66, 3.86, 4.06, 4.34, 4.62, 4.74, 4.80];
    var grid = el('div', { class: 'w-grid-inputs' }), inputs = [];
    labels.forEach(function (l, i) {
      var b = el('div'), id = 'w' + (++uid);
      b.appendChild(el('label', { for: id }, l + ' %'));
      var inp = el('input', { id: id, type: 'number', step: '0.01', value: base[i] });
      inp.addEventListener('input', function () { draw(); });
      b.appendChild(inp); grid.appendChild(b); inputs.push(inp);
    });
    w.appendChild(grid);
    var c = controls(w), upd = function () { draw(); };
    var meth = select(c, { label: 'Interpolation', options: [['lin', 'Linear on zero rates'], ['ff', 'Flat forward (linear log discount factor)'], ['nat', 'Natural cubic spline on zero rates'], ['mono', 'Monotone cubic on zero rates']], value: 'lin', on: upd });
    var bp = select(c, { label: 'Pillar to bump', options: labels.map(function (l, i) { return [String(i), l]; }), value: '5', on: upd });
    var bs = slider(c, { label: 'Bump size', min: -50, max: 50, step: 1, value: 0, fmt: function (x) { return (x > 0 ? '+' : '') + x + ' bp'; }, on: upd });
    var q = slider(c, { label: 'Query tenor', min: 0.25, max: 30, step: 0.25, value: 4, fmt: function (x) { return x + L(' y', ' 年'); }, on: upd });
    var st = stats(w), tb = tabs(w, ['Zero curve and forwards', 'Effect of the bump'], upd), ch = chartBox(w);
    var lg = el('div'); w.appendChild(lg);
    var note = el('p', { class: 'w-note' }); w.appendChild(note);
    function curve(z) {
      var m = meth.v;
      if (m === 'ff') {
        var ld = tenors.map(function (t, i) { return z[i] * t; }), f = linear(tenors, ld);
        return function (t) { if (t <= tenors[0]) return z[0]; if (t >= 30) return f(30) / 30 + (t > 30 ? 0 : 0); return f(t) / t; };
      }
      return m === 'lin' ? linear(tenors, z) : m === 'nat' ? natSpline(tenors, z) : pchip(tenors, z);
    }
    function draw() {
      var z = inputs.map(function (i) { return (+i.value) / 100; }), zb = z.slice();
      zb[+bp.v] += bs.v / 1e4;
      var f = curve(zb), f0 = curve(z);
      var fwd = function (fn, t) { var a = t, b = t + 0.25; return (fn(b) * b - fn(a) * a) / 0.25; };
      var zq = f(q.v);
      setStats(st, [[L('Zero rate at ' + q.v + 'y', q.v + ' 年零息利率'), fmt(zq * 100, 4) + '%'], ['Discount factor', fmt(Math.exp(-zq * q.v), 6)], [L('3M forward starting ' + q.v + 'y', q.v + ' 年起始的 3 个月远期'), fmt(fwd(f, q.v) * 100, 4) + '%'], [L('Change from bump at ' + q.v + 'y', '微调对 ' + q.v + ' 年的影响'), fmt((zq - f0(q.v)) * 1e4, 2) + ' bp']]);
      var ts = range(0.25, 30, 238);
      if (tb.i === 0) {
        var zc = ts.map(function (t) { return [t, f(t) * 100]; }), fc = ts.slice(0, -1).map(function (t) { return [t, fwd(f, t) * 100]; });
        chart(ch, { x: [0, 30], series: [{ pts: fc, cls: 's2', sw: 1.6 }, { pts: zc, cls: 's1' }], points: tenors.map(function (t, i) { return { x: t, y: zb[i] * 100, cls: 'f1', r: 4 }; }), xl: 'Tenor (years)', yl: 'Rate (% p.a., cont. comp.)', aria: 'Zero curve and forward rates' });
        lg.innerHTML = tr('<div class="w-legend"><span><i style="background:var(--s1)"></i>Interpolated zero curve (dots are pillars)</span><span><i style="background:var(--s2)"></i>3-month forward rates</span></div>');
      } else {
        var dz = ts.map(function (t) { return [t, (f(t) - f0(t)) * 1e4]; }), df = ts.slice(0, -1).map(function (t) { return [t, (fwd(f, t) - fwd(f0, t)) * 1e4]; });
        chart(ch, { x: [0, 30], series: [{ pts: df, cls: 's2', sw: 1.6 }, { pts: dz, cls: 's1' }], zero: true, xl: 'Tenor (years)', yl: 'Change (bp)', aria: 'Effect of bumping one pillar' });
        lg.innerHTML = tr('<div class="w-legend"><span><i style="background:var(--s1)"></i>Change in zero rate</span><span><i style="background:var(--s2)"></i>Change in 3M forward</span></div>');
      }
      var msg = { lin: 'Linear on zero rates is local (a bump only moves the two neighbouring segments) but the forward curve has jumps at every pillar.', ff: 'Flat forward gives a step-shaped forward curve: simple, local and robust, common for discounting curves in production.', nat: 'A natural cubic spline is smooth but not local: bump one pillar and every tenor moves, with ripples of the opposite sign. This makes risk by pillar harder to read.', mono: 'Monotone cubic is smooth, avoids overshooting between pillars and keeps bumps fairly local. Production curves often use monotone-convex or similar schemes.' };
      note.textContent = tr(msg[meth.v]);
    }
    draw();
  };

  // ================================================================== 7. volatility smile
  W['vol-smile'] = function (w) {
    header(w, 'FX volatility smile from ATM, risk reversals and butterflies', 'FX option brokers quote five numbers per expiry: ATM volatility, the 25-delta and 10-delta risk reversals (call vol minus put vol) and butterflies (average wing vol minus ATM). Rebuild the smile, convert each delta to a strike, and check for butterfly arbitrage. Simplified smile-strangle convention; spot delta; AUD/USD defaults.');
    var c = controls(w), upd = function () { draw(); };
    var atm = slider(c, { label: 'ATM vol', min: 3, max: 30, step: 0.05, value: 9.5, fmt: function (x) { return fmt(x, 2) + '%'; }, on: upd });
    var rr25 = slider(c, { label: '25D risk reversal', min: -5, max: 5, step: 0.05, value: -1.2, fmt: function (x) { return fmt(x, 2); }, on: upd });
    var bf25 = slider(c, { label: '25D butterfly', min: -0.5, max: 3, step: 0.05, value: 0.25, fmt: function (x) { return fmt(x, 2); }, on: upd });
    var rr10 = slider(c, { label: '10D risk reversal', min: -10, max: 10, step: 0.05, value: -2.3, fmt: function (x) { return fmt(x, 2); }, on: upd });
    var bf10 = slider(c, { label: '10D butterfly', min: -0.5, max: 6, step: 0.05, value: 0.85, fmt: function (x) { return fmt(x, 2); }, on: upd });
    var Dy = slider(c, { label: 'Days to expiry', min: 7, max: 730, step: 1, value: 91, fmt: function (x) { return x + L(' d', ' 天'); }, on: upd });
    var st = el('div'); w.appendChild(st);
    var tb = tabs(w, ['Smile vs strike', 'Smile vs delta', 'Implied probability density'], upd), ch = chartBox(w);
    var note = el('p', { class: 'w-note' }); w.appendChild(note);
    var S = 0.65, rd = 0.043, rf = 0.041;
    function draw() {
      var T = Dy.v / 365, A = atm.v, v25c = A + bf25.v + rr25.v / 2, v25p = A + bf25.v - rr25.v / 2, v10c = A + bf10.v + rr10.v / 2, v10p = A + bf10.v - rr10.v / 2;
      var F = S * Math.exp((rd - rf) * T);
      var pts = [
        ['10D put', -0.10, v10p, false], ['25D put', -0.25, v25p, false], ['ATM (DNS)', 0, A, null], ['25D call', 0.25, v25c, true], ['10D call', 0.10, v10c, true]];
      var bad = pts.some(function (p) { return p[2] <= 0; });
      var rows = pts.map(function (p) {
        var K = p[3] === null ? F * Math.exp(0.5 * Math.pow(A / 100, 2) * T) : strikeFromDelta({ S: S, T: T, rd: rd, rf: rf, v: p[2] / 100, delta: Math.abs(p[1]), isCall: p[3], conv: 'spot' }).K;
        return { label: p[0], vol: p[2], K: K, x: p[1] };
      });
      var tbl = L('<table><thead><tr><th>Point</th><th class="num">Volatility</th><th class="num">Strike</th><th class="num">Premium (pips)</th></tr></thead><tbody>', '<table><thead><tr><th>报价点</th><th class="num">波动率</th><th class="num">行权价</th><th class="num">期权费（点）</th></tr></thead><tbody>');
      rows.forEach(function (r) { var isC = r.label.indexOf('call') >= 0 || (r.label.indexOf('ATM') >= 0); var g = gk(S, r.K, T, rd, rf, r.vol / 100, isC); tbl += '<tr><td>' + tr(r.label) + '</td><td class="num">' + fmt(r.vol, 2) + '%</td><td class="num">' + fmt(r.K, 4) + '</td><td class="num">' + fmt(g.price * 1e4, 1) + (r.label.indexOf('ATM') >= 0 ? L(' (call)', '（看涨）') : '') + '</td></tr>'; });
      st.innerHTML = tbl + '</tbody></table>';
      if (bad) { ch.innerHTML = ''; note.className = 'w-note alert'; note.textContent = tr('A wing volatility is zero or negative: these quotes are inconsistent.'); return; }
      for (var q = 1; q < rows.length; q++) { if (!(rows[q].K > rows[q - 1].K)) { ch.innerHTML = ''; note.className = 'w-note alert'; note.textContent = L('Inconsistent quotes: the ' + rows[q - 1].label + ' strike is not below the ' + rows[q].label + ' strike, so the wings cross. No arbitrage-free smile fits these quotes; a market data check should flag them.', '报价不一致：' + tr(rows[q - 1].label) + ' 的行权价不低于 ' + tr(rows[q].label) + ' 的行权价，两翼交叉。没有任何无套利的微笑曲线能拟合这些报价，市场数据检查应当标记它们。'); return; } }
      var lk = rows.map(function (r) { return Math.log(r.K / F); }), vv = rows.map(function (r) { return r.vol; });
      var sm = pchip(lk, vv);
      var volK = function (K) { return sm(Math.log(K / F)); };
      var kLo = rows[0].K, kHi = rows[4].K; // check and plot only inside the quoted range: flat extrapolation beyond the wings creates artificial kinks
      // butterfly arbitrage check: call prices must be convex in strike
      var n = 200, dk = (kHi - kLo) / n, calls = [], viol = [];
      for (var i = 0; i <= n; i++) { var K = kLo + i * dk; calls.push(gk(S, K, T, rd, rf, volK(K) / 100, true).price); }
      var dens = [];
      for (i = 2; i < n - 1; i++) { var d2 = (calls[i + 1] - 2 * calls[i] + calls[i - 1]) / (dk * dk); dens.push([kLo + i * dk, Math.exp(rd * T) * d2]); if (d2 < -1e-6) viol.push(kLo + i * dk); }
      if (tb.i === 0) {
        chart(ch, { x: [kLo, kHi], series: [{ pts: range(kLo, kHi, 160).map(function (K) { return [K, volK(K)]; }), cls: 's1' }], points: rows.map(function (r) { return { x: r.K, y: r.vol, cls: 'f2', label: r.label }; }), vlines: [{ x: F, label: 'forward' }], xl: 'Strike', yl: 'Implied volatility (%)', xf: function (t) { return t.toFixed(3); }, aria: 'Volatility smile against strike' });
      } else if (tb.i === 1) {
        var dpts = [[-0.10, v10p], [-0.25, v25p], [0, A], [0.25, v25c], [0.10, v10c]];
        var order = [[0, v10p], [1, v25p], [2, A], [3, v25c], [4, v10c]];
        chart(ch, { x: [-0.2, 4.2], series: [{ pts: order.map(function (p) { return [p[0], p[1]]; }), cls: 's1' }], points: order.map(function (p, i) { return { x: p[0], y: p[1], cls: 'f2', label: ['10P', '25P', 'ATM', '25C', '10C'][i] }; }), xl: 'Quoted delta point (puts on the left, calls on the right)', yl: 'Implied volatility (%)', xf: function () { return ''; }, aria: 'Volatility smile by delta' });
        void dpts;
      } else {
        chart(ch, { x: [kLo, kHi], series: [{ pts: dens, cls: 's3' }], zero: true, vlines: [{ x: F, label: 'forward' }], xl: 'AUD/USD at expiry', yl: 'Probability density', xf: function (t) { return t.toFixed(3); }, yf: function (t) { return fmt(t, 0); }, aria: 'Implied probability density' });
      }
      note.className = viol.length ? 'w-note alert' : 'w-note';
      note.textContent = viol.length ? L('Butterfly arbitrage: call prices are not convex in strike near ' + fmt(viol[0], 4) + ' (implied density negative). A market data check should flag this surface.', '蝶式套利：在行权价 ' + fmt(viol[0], 4) + ' 附近，看涨期权价格对行权价不是凸的（隐含密度为负）。市场数据检查应当标记这个曲面。') : tr(rr25.v < 0 ? 'Negative risk reversal: AUD puts are more expensive in volatility terms than AUD calls (downside skew). The implied density has a fatter left tail. No butterfly arbitrage detected on this grid.' : 'No butterfly arbitrage detected on this grid.');
    }
    draw();
  };

  // ================================================================== 8. day count and business days
  W['day-count'] = function (w) {
    header(w, 'Day count and business day calculator', 'Interest = notional &times; rate &times; year fraction. The year fraction depends on the day count convention, and the payment date depends on the business day convention and holiday calendar. The Sydney calendar here is an illustrative 2026 list for teaching only; production systems use maintained holiday calendar data.');
    var c = controls(w), upd = function () { draw(); };
    var sd = numberBox(c, { label: 'Start date', type: 'date', value: '2026-01-15', on: upd });
    var ed = numberBox(c, { label: 'Unadjusted end date', type: 'date', value: '2026-07-15', on: upd });
    var nt = numberBox(c, { label: 'Notional (A$)', value: 1000000, step: 1000, on: upd });
    var rt = numberBox(c, { label: 'Rate (% p.a.)', value: 4, step: 0.01, on: upd });
    var bdc = select(c, { label: 'Business day convention', options: [['none', 'Unadjusted'], ['f', 'Following'], ['mf', 'Modified following'], ['p', 'Preceding']], value: 'mf', on: upd });
    var cal = select(c, { label: 'Holiday calendar', options: [['we', 'Weekends only'], ['syd', 'Sydney 2026 (illustrative)']], value: 'syd', on: upd });
    var out = el('div'); w.appendChild(out);
    var syd = ['2026-01-01', '2026-01-26', '2026-04-03', '2026-04-06', '2026-06-08', '2026-08-03', '2026-10-05', '2026-12-25', '2026-12-28'];
    function parse(s) { var p = s.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
    function iso(d) { return d.toISOString().slice(0, 10); }
    function isBiz(d) { var wd = d.getUTCDay(); if (wd === 0 || wd === 6) return false; return !(cal.v === 'syd' && syd.indexOf(iso(d)) >= 0); }
    function add(d, n) { return new Date(d.getTime() + n * 864e5); }
    function adjust(d) {
      if (bdc.v === 'none' || isBiz(d)) return d;
      var x = d;
      if (bdc.v === 'p') { while (!isBiz(x)) x = add(x, -1); return x; }
      while (!isBiz(x)) x = add(x, 1);
      if (bdc.v === 'mf' && x.getUTCMonth() !== d.getUTCMonth()) { x = d; while (!isBiz(x)) x = add(x, -1); }
      return x;
    }
    function leap(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }
    function draw() {
      if (!sd.v || !ed.v) return;
      var a = parse(sd.v), b0 = parse(ed.v), b = adjust(b0);
      var days = Math.round((b - a) / 864e5);
      var y1 = a.getUTCFullYear(), m1 = a.getUTCMonth() + 1, d1 = a.getUTCDate(), y2 = b.getUTCFullYear(), m2 = b.getUTCMonth() + 1, d2 = b.getUTCDate();
      var u1 = Math.min(d1, 30), u2 = (d2 === 31 && u1 >= 30) ? 30 : d2;
      var e1 = Math.min(d1, 30), e2 = Math.min(d2, 30);
      var d360 = 360 * (y2 - y1) + 30 * (m2 - m1) + (u2 - u1), d360e = 360 * (y2 - y1) + 30 * (m2 - m1) + (e2 - e1);
      var aa = 0, cur = a;
      while (cur < b) { var ny = new Date(Date.UTC(cur.getUTCFullYear() + 1, 0, 1)), end = ny < b ? ny : b; aa += Math.round((end - cur) / 864e5) / (leap(cur.getUTCFullYear()) ? 366 : 365); cur = end; }
      var N = nt.v, R = rt.v / 100;
      var rows = [['ACT/365 Fixed', days + ' / 365', days / 365, L('AUD, GBP, NZD money markets and swaps; Australian bank bills', '澳元、英镑、新西兰元货币市场与掉期；澳大利亚银行票据')], ['ACT/360', days + ' / 360', days / 360, L('USD, EUR money markets; SOFR and €STR swaps', '美元、欧元货币市场；SOFR 和 €STR 掉期')], [L('30/360 (bond basis)', '30/360（债券基准）'), d360 + ' / 360', d360 / 360, L('US corporate bonds; EUR swap fixed legs (30E variant)', '美国公司债；欧元掉期固定端（30E 变体）')], ['30E/360', d360e + ' / 360', d360e / 360, L('Eurobonds', '欧洲债券')], ['ACT/ACT ISDA', L('split by calendar year', '按日历年拆分'), aa, L('Some swaps; government bonds use the related ACT/ACT ICMA (per coupon period)', '部分掉期；政府债券使用相关的 ACT/ACT ICMA（按付息期）')]];
      var wd = (ZH ? ['周日', '周一', '周二', '周三', '周四', '周五', '周六'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'])[b.getUTCDay()];
      var h = L('<p class="w-note">Adjusted end date: <b>' + iso(b) + '</b> (' + wd + ')' + (iso(b) !== iso(b0) ? ', moved from ' + iso(b0) + ' because that is not a business day' : '') + '. Actual days: <b>' + days + '</b>.</p>', '<p class="w-note">调整后的结束日：<b>' + iso(b) + '</b>（' + wd + '）' + (iso(b) !== iso(b0) ? '，由 ' + iso(b0) + ' 调整而来，因为该日不是营业日' : '') + '。实际天数：<b>' + days + '</b>。</p>');
      h += L('<table><thead><tr><th>Convention</th><th>Day count</th><th class="num">Year fraction</th><th class="num">Interest (A$)</th><th>Typical use</th></tr></thead><tbody>', '<table><thead><tr><th>惯例</th><th>天数计算</th><th class="num">年化比例</th><th class="num">利息（澳元）</th><th>典型用途</th></tr></thead><tbody>');
      rows.forEach(function (r) { h += '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td class="num">' + fmt(r[2], 6) + '</td><td class="num">' + fmt(N * R * r[2], 2) + '</td><td>' + r[3] + '</td></tr>'; });
      out.innerHTML = h + '</tbody></table>';
    }
    draw();
  };

  // ------------------------------------------------------------------ boot
  function boot() {
    document.querySelectorAll('[data-widget]').forEach(function (w) {
      var f = W[w.getAttribute('data-widget')];
      if (!f) { w.innerHTML = '<p class="w-note alert">' + L('Unknown widget.', '未知的交互工具。') + '</p>'; return; }
      try { f(w); } catch (e) { w.innerHTML = '<p class="w-note alert">' + L('This widget failed to load: ', '该交互工具加载失败：') + e.message + '</p>'; }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

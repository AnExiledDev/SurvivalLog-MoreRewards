using ExiledToolkit.Kit;

namespace MoreRewards.Core;

/// <summary>
/// Every line the mod shows the player, in English and Simplified Chinese. A line with a {0} is filled in where it is
/// used, so each language can put the number or the name where it reads best.
/// </summary>
public static class Texts
{
    /// <summary>Goes between names in a list.</summary>
    public static readonly Phrase ListComma = new(", ", "、");

    /// <summary>Why a reward can't be had right now, on the shop's rows and in its toasts.</summary>
    public static class Why
    {
        public static readonly Phrase SwitchedOff = new("Switched off in the game", "游戏中已关闭");
        public static readonly Phrase Banned = new("Banned this run", "本局已禁用");
        public static readonly Phrase Owned = new("You own it", "已拥有");
        public static readonly Phrase ModeBlocked = new("Not in this game mode", "当前模式不可用");
        public static readonly Phrase OnlyFor = new("For {0} only", "仅限 {0}");
        public static readonly Phrase FromDay = new("From day {0}", "第 {0} 天起");
        public static readonly Phrase Needs = new("Needs {0} first", "需要先获得 {0}");
        public static readonly Phrase NotYet = new("Not available yet", "暂不可用");
        public static readonly Phrase NoBuysLeft = new("No shop purchases left today", "今日购买次数已用完");
    }

    /// <summary>The toasts on the rewards screen.</summary>
    public static class Toast
    {
        public static readonly Phrase LocksFull = new("All {0} locks are in use", "{0} 个锁定已全部使用");
        public static readonly Counted BanCost = new(new("Banning costs {0} survival point", "禁用需要 {0} 生存点"), new("Banning costs {0} survival points", "禁用需要 {0} 生存点"));
        public static readonly Phrase Banned = new("Banned: {0}", "已禁用：{0}");
        public static readonly Phrase BannedFree = new("Banned: {0} (free ban, {1} left)", "已禁用：{0}（免费禁用，剩余 {1} 次）");
        public static readonly Phrase Unbanned = new("Ban removed: {0}", "已解除禁用：{0}");
        /// <summary>{0} is the points given back, {1} the rewards.</summary>
        public static readonly Counted UnbannedRefund = new(new("Ban removed: {1} (+{0} survival point)", "已解除禁用：{1}（+{0} 生存点）"), new("Ban removed: {1} (+{0} survival points)", "已解除禁用：{1}（+{0} 生存点）"));
        public static readonly Phrase TooPoor = new("Not enough survival points ({0} needed)", "生存点不足（需要 {0}）");
        public static readonly Counted Lottery = new(new("Lottery ticket: {0} survival point", "彩票：{0} 生存点"), new("Lottery ticket: {0} survival points", "彩票：{0} 生存点"));
        public static readonly Phrase Crate = new("Supply crate: {0}", "补给箱：{0}");
        public static readonly Phrase CrateFull = new("Supply crate: {0} (your bag was full, so some are on the ground)", "补给箱：{0}（背包已满，部分物品掉在地上）");

        /// <summary>One item in the supply crate list: {0} is how many, {1} the item's name.</summary>
        public static readonly Phrase CrateItem = new("{0} {1}", "{1} x{0}");
    }

    /// <summary>What the Rewards tab says after the player saves the rewards file.</summary>
    public static class Tab
    {
        public static readonly Phrase Saved = new("Saved. The changes apply now.", "已保存，修改立即生效。");
        public static readonly Phrase NotSaved = new("Not saved: {0}", "未保存：{0}");
    }

    /// <summary>
    /// The words page.js shows on the rewards screen. The page keeps only the English and looks each line up in the
    /// words <see cref="PageData.Words"/> sends it.
    /// </summary>
    public static class Page
    {
        public static readonly Phrase[] Lines =
        {
            new("Ban", "禁用"),
            new("Lock: keep it through refreshes and into tomorrow ({0}/{1})", "锁定：刷新和第二天都会保留它（{0}/{1}）"),
            new("Locked: kept through refreshes and into tomorrow. Click again to unlock.", "已锁定：刷新和第二天都会保留。再点一次解除锁定。"),
            new("All locks are in use. Unlock a card first.", "锁定已用完，先解除一张的锁定。"),
            new("Interest tomorrow: +{0}", "明日利息：+{0}"),
            new("Cash when you leave: ${0}", "离开时换成现金：${0}"),
            new("Prices now: card price {0}", "当前价格：卡片价格 {0}"),
            new("Each purchase adds {0}, resets every day", "每次购买再涨 {0}，每天重置"),
            new("Each purchase adds {0}, resets every 7 days", "每次购买再涨 {0}，每 7 天重置"),
            new("Each purchase adds {0}, never resets", "每次购买再涨 {0}，不重置"),
            new("Purchases left today: {0}", "今日还可购买 {0}"),
            new("Search rewards by name or what they do", "搜索奖励名称或描述"),
            new("Only what I can buy", "只看可购买"),
            new("Survival points: {0}", "拥有生存点：{0}"),
            new("You can buy any reward the game could offer you here, even ones that would not show up today.", "游戏可能给你的任何奖励都能在这里买到，今天不会出现的也可以。"),
            new("Buy", "购买"),
            new("Needs another reward first: double price", "还没获得前置奖励：双倍价格"),
            Why.NoBuysLeft,
            new("No reward matches.", "没有匹配的奖励。"),
            new("Bans", "禁用列表"),
            new("Free bans left: {0}", "剩余免费禁用次数：{0}"),
            new("Removing a ban lets its rewards be offered again and gives back {0}% of what it cost.", "解除禁用后，这些奖励可以再次出现，并退还禁用花费的 {0}%。"),
            new("Nothing is banned this run.", "本局没有禁用任何奖励。"),
            new("Remove", "解除"),
            new("Settings", "设置"),
            new("More Rewards settings. Changes are saved and apply at once, except the ones marked as needing a restart.", "更多奖励的设置。修改会保存并立即生效，标明需要重启的除外。"),
            new("takes effect after a restart", "重启游戏后生效"),
            new("Default: {0}", "默认：{0}"),
            ListComma,
        };

        /// <summary>The settings' section names, as the config file has them.</summary>
        public static readonly Phrase[] Sections =
        {
            new("General", "通用"),
            new("Rewards", "奖励"),
            new("Interest", "利息"),
            new("Locks", "锁定"),
            new("Cards", "卡片"),
            new("Shop", "商店"),
        };

        /// <summary>The shop's category chips, keyed by the category RewardKind gives a reward.</summary>
        public static readonly (string Key, Phrase Label)[] Categories =
        {
            ("all", new("All", "全部")),
            ("body", new("Body", "身体")),
            ("food", new("Food", "食物")),
            ("farming", new("Farming", "种植")),
            ("recipes", new("Recipes", "配方")),
            ("cooking", new("Cooking", "烹饪")),
            ("traps", new("Traps", "陷阱")),
            ("trade", new("Trade", "交易")),
            ("power", new("Power", "电力")),
            ("airdrops", new("Airdrops", "空投")),
            ("skills", new("Skills", "技能")),
            ("defense", new("Defense", "防御")),
            ("storage", new("Storage", "储物")),
            ("crafting", new("Crafting", "制作")),
            ("speed", new("Speed", "速度")),
        };

        /// <summary>The shop's how-long-it-lasts chips.</summary>
        public static readonly (string Key, Phrase Label)[] Lives =
        {
            ("all", new("All", "全部")),
            ("perm", new("Permanent", "永久")),
            ("once", new("One-time", "一次性")),
            ("timed", new("Temporary", "限时")),
        };

        /// <summary>How long a timed reward lasts, on its card and its shop row, and the points missing for a shop row.</summary>
        public static readonly Counted[] Counts =
        {
            new(new("{0} day", "持续{0}天"), new("{0} days", "持续{0}天")),
            new(new("{0} hour", "持续{0}小时"), new("{0} hours", "持续{0}小时")),
            new(new("{0} min", "持续{0}分钟"), new("{0} min", "持续{0}分钟")),
            new(new("You need {0} more point", "还差 {0} 点"), new("You need {0} more points", "还差 {0} 点")),
        };
    }
}

using System.Collections.Generic;
using System.Linq;
using ExiledToolkit.Kit;
using ExiledToolkit.Web;

namespace MoreRewards.Core;

/// <summary>
/// The words the Rewards tab (rewards-tab.js) shows on screen, keyed by their English so a translation can change
/// them there. The lines it writes into the game's files are in <see cref="RewardFileText"/>. Words the reward editor
/// from Exiled's Toolkit already has, such as More power and LEVEL, come from the Toolkit.
/// </summary>
public static class RewardsTabTexts
{
    /// <summary>How many levels a reward has, in the reward list.</summary>
    public static readonly Counted Levels = new(new("{0} level", "{0}级"), new("{0} levels", "{0}级"));

    /// <summary>The heading over how an effect reads at the chosen reward's levels.</summary>
    public static readonly Counted ReadsAt = new(new("How it reads at {0} level", "显示效果：{0}级"), new("How it reads at {0} levels", "显示效果：{0}级"));

    /// <summary>How many rewards a pool holds.</summary>
    public static readonly Counted Rewards = new(new("{0} reward", "{0}个奖励"), new("{0} rewards", "{0}个奖励"));

    /// <summary>What a reward's first level costs, on its row.</summary>
    public static readonly Counted Points = new(new("{0} point", "{0} 点"), new("{0} points", "{0} 点"));

    /// <summary>The names of the effects More Rewards adds.</summary>
    public static readonly Phrase[] Names =
    {
        new("Better wind turbines", "风力增效"),
        new("Higher interest", "更高回息"),
        new("More cards to pick from", "更多可选卡片"),
        new("More locks", "更多锁定"),
        new("Free refreshes", "免费刷新"),
        new("Free bans", "免费禁用"),
        new("Lottery", "彩票"),
        new("Supply crate", "补给箱"),
    };

    /// <summary>What each of those effects does, one line each.</summary>
    public static readonly Phrase[] What =
    {
        new("Wind turbines make more power. Needs Wind Power.", "风力发电机产电更多。需要Wind Power模组。"),
        new("Your survival points earn more interest each day, and the most a day can pay goes up.", "每天生存点的回息更多，单日回息上限也提高。"),
        new("The end of the day and each refresh show more cards, up to 20.", "每天结束时和每次刷新显示更多卡片，最多 20 张。"),
        new("You can lock more cards on the rewards screen. One card is always left unlocked.", "生存规划界面可以锁定更多卡片。总会留一张不锁定。"),
        new("The first refreshes each day cost nothing.", "每天前几次刷新不花生存点。"),
        new("Ban cards for free, even with the ban button turned off in the settings. Each one is used up.", "可以免费禁用卡片，即使设置里关闭了禁用按钮。每次用掉一个。"),
        new("Pays out a random number of survival points when bought.", "购买时随机获得生存点。"),
        new("Puts a set list of items in your bag when bought. Change the items in MoreRewards.Rewards.json.", "购买时把固定的物品放进背包。物品在 MoreRewards.Rewards.json 中修改。"),
    };

    /// <summary>
    /// The names of the numbers those effects take. More locks and Free bans are effect names too, so they are in
    /// Names.
    /// </summary>
    public static readonly Phrase[] Labels =
    {
        new("More interest", "回息增加"),
        new("Higher limit", "上限增加"),
        new("More cards", "卡片增加"),
        new("Free a day", "每天免费"),
        new("Least", "最少"),
        new("Most", "最多"),
    };

    /// <summary>The units next to those numbers.</summary>
    public static readonly Phrase[] Units =
    {
        new("points", "点"),
    };

    /// <summary>Everything else the tab shows.</summary>
    public static readonly Phrase[] Screen =
    {
        new("Day {0}", "第{0}天"),
        new("Every day", "每天"),
        new("{0} days in {1}-{2}", "第{1}-{2}天中的{0}天"),
        new("Days {0}", "第{0}天"),
        new("The game sent no day table.", "游戏没有发来每日抽取表。"),
        new("Days", "天数"),
        new("After the last day, the game keeps using the last one.", "最后一天之后，游戏一直用最后一天的设置。"),
        new("Biggest", "最大"),
        new("empty", "空"),
        new("Draw earlier", "提前抽取"),
        new("Draw later", "推后抽取"),
        new("Pool {0}", "卡池 {0}"),
        new("drawn", "个"),
        new("Remove", "移除"),
        new("Add a pool", "添加卡池"),
        new("Back to the game's", "恢复游戏原设"),
        new("No pools, so this day offers nothing.", "没有卡池，这一天什么都不会出现。"),
        new("Test draw", "试抽"),
        new("Uses the pools and weights in this tab, unsaved changes too, and the first and last days. It does not know what you own, your character or your needs, so the game may skip some of these.", "使用本页的卡池和权重，包括没保存的修改，也看开始和最后一天。它不知道你拥有什么、你的角色和条件，所以游戏可能会跳过其中一些。"),
        new("Draw", "抽取"),
        new("At the end of this day the game goes down this list in order and draws that many rewards from each pool, never the same one twice. It keeps the first 3, so a pool lower down only comes up when the ones above come up short.", "这一天结束时，游戏按顺序从每个卡池抽出设定数量的奖励，不会重复。它只留前 3 个，所以下面的卡池只在上面的抽不够时才会出现。"),
        new("You get {0} cards a day (OptionCount), so More Rewards draws the other {1} from these pools. A pool that draws 2 gives twice as many of them as a pool that draws 1. More cards means every reward comes up more often.", "你每天有 {0} 张卡（OptionCount），所以更多奖励会从这些卡池再抽 {1} 张。抽 2 张的卡池给的是抽 1 张的两倍。卡越多，每个奖励出现得越常。"),
        new("Always offered rewards take the first cards.", "必定出现的奖励占前几张卡。"),
        new("Click a pool to see what is in it.", "点卡池可以看里面有什么。"),
        new("Nothing is in this pool.", "这个卡池是空的。"),
        new("weight {0}", "权重 {0}"),
        new("Nothing came up: these pools are empty.", "什么都没抽到：这些卡池是空的。"),
        new("Always offered", "必定出现"),
        new("not shown", "不显示"),
        new("The rewards file could not be read, so this tab will not save over it.", "无法读取奖励文件，本页不会覆盖它。"),
        new("Choose what it gives first: {0}", "请先选择效果：{0}"),
        new("Put every level in a pool first, or it is never offered: {0}", "请先把每一级放进卡池，否则永远不会出现：{0}"),
        new("Reading the rewards...", "正在读取奖励..."),
        new("End-of-day rewards", "每日奖励"),
        new("What each reward costs, its levels, what it gives and the pools it comes from. Saving applies at once.", "每个奖励的消耗、等级、效果和所在卡池。保存后立即生效。"),
        new("Discard", "放弃"),
        new("Save", "保存"),
        new("Changed {0}", "已修改 {0}"),
        new("All rewards {0}", "全部奖励 {0}"),
        new("Day draw {0}", "每日抽取 {0}"),
        new("New reward", "新奖励"),
        new("The rewards file could not be read, so this tab will not save over it. Fix or delete MoreRewards.Rewards.json, then restart the game.", "无法读取奖励文件，本页不会覆盖它。请修复或删除 MoreRewards.Rewards.json，然后重启游戏。"),
        new("You have not changed any rewards yet.", "还没有改过任何奖励。"),
        new("Show all rewards", "查看全部奖励"),
        new("All rewards", "全部奖励"),
        new("Changed", "已修改"),
        new("More Rewards", "更多奖励"),
        new("New", "新"),
        new("Switch your changes on or off", "开关你的修改"),
        new("Switch this reward on or off", "开关此奖励"),
        new("This reward uses parts of the file the tab cannot edit. Change it in MoreRewards.Rewards.json.", "此奖励使用了本页无法编辑的文件内容。请在 MoreRewards.Rewards.json 中修改。"),
        new("More Rewards adds this reward while ExtraRewards is on. Change it here and your version replaces it.", "开启ExtraRewards时，更多奖励会加入此奖励。在这里修改后，你的版本会替换它。"),
        new("More Rewards adds this reward while Wind Power is installed. Change it here and your version replaces it.", "安装Wind Power时，更多奖励会加入此奖励。在这里修改后，你的版本会替换它。"),
        new("This is one of the game's rewards, and it hasn't been changed.", "这是游戏中的奖励，没有改动过。"),
        new("Your version of a reward More Rewards adds. Reset puts back the mod's.", "你修改过的更多奖励自带奖励。重置可恢复模组的版本。"),
        new("A reward of your own. Pick its icon, name, effects and pools. The description is made from the numbers.", "你自己的奖励。选图标、名称、效果和卡池。描述会根据数字生成。"),
        new("A new reward, copied from {0}", "一个新奖励，复制自{0}"),
        new("You can change what it gives, its cost, levels and text here.", "这里可以改效果、消耗、等级和文字。"),
        new("You can change this reward's cost, levels and text here, but not what it gives.", "这里可以修改此奖励的消耗、等级和文字，但不能修改它的效果。"),
        new("The game's code runs this reward, so there is no effect to show. Any effect you add works on top of it.", "此奖励由游戏的代码运行，没有可显示的效果。添加的效果会额外生效。"),
        new("Look", "外观"),
        new("Icon and name", "图标和名称"),
        new("Change", "更换"),
        new("Name", "名称"),
        new("Game", "游戏"),
        new("What it gives", "效果"),
        new("Effects from the game and More Rewards", "来自游戏和更多奖励的效果"),
        new("Nothing yet. A reward needs at least one effect.", "还没有效果。奖励至少需要一个效果。"),
        new("Choose what it gives", "选择效果"),
        new("Add another effect", "再添加一个效果"),
        new("this level", "本级"),
        new("In the game each level is a reward of its own, with its own name, text and cost. A level only comes up once the player owns the one below it.", "游戏里每一级都是单独的奖励，有自己的名称、描述和消耗。玩家拥有前一级后，才会出现下一级。"),
        new("The game's levels above Lv.{0} are switched off, so they are never offered. + Level puts them back.", "游戏在 Lv.{0} 以上的等级已关闭，不会再出现。点「+ 等级」可以加回来。"),
        new("not in the day draw", "不在每日抽取中"),
        new("weight", "权重"),
        new("Add to a pool", "加入卡池"),
        new("Use these pools for every level", "所有等级使用这些卡池"),
        new("Not in any pool, so the game never offers this level.", "不在任何卡池中，游戏永远不会提供这一级。"),
        new("\"Any day\" also puts it in pool {1} at weight {0}. That is a day's biggest pool.", "「任何一天」还会把它以权重 {0} 加入卡池 {1}。这是某一天最大的卡池。"),
        new("\"Any day\" also puts it in pools {1} at weight {0}. Those are the biggest pools of each day.", "「任何一天」还会把它以权重 {0} 加入卡池 {1}。这些是每天最大的卡池。"),
        new("Pools (Lv.{0})", "卡池 (Lv.{0})"),
        new("Where the game draws it from. A higher weight comes up more often.", "游戏从哪些卡池抽取它。权重越高越常出现。"),
        new("You can't remove the game's pools, only change their weight.", "游戏原有的卡池不能移除，只能改权重。"),
        new("none", "无"),
        new("Offered from day {0}", "第{0}天起出现"),
        new("Offered from the first day", "从第一天起出现"),
        new("No last day", "没有最后一天"),
        new("Before its first day, so it is never offered", "早于开始的那天，所以永远不会出现"),
        new("Not offered after day {0}", "第{0}天之后不再出现"),
        new("In the biggest pool of every day at this weight", "以这个权重加入每天最大的卡池"),
        new("Off. Give it a weight to add it to the biggest pool of every day.", "关闭。给它一个权重，就会加入每天最大的卡池。"),
        new("Also needs", "还需要"),
        new("Set by the game", "游戏设定"),
        new("When it is offered", "出现条件"),
        new("When the game can offer it, and to whom.", "游戏什么时候、给谁提供它。"),
        new("From day", "从第几天"),
        new("To day", "到第几天"),
        new("Any day", "任何一天"),
        new("Runs", "模式"),
        new("Characters", "角色"),
        new("None picked, so every character gets it", "未选，所有角色都能拿到"),
        new("Rewards you need first", "需要先拥有的奖励"),
        new("Furniture you can build", "可以建造的家具"),
        new("Type IDs split by commas. Leave a box empty to keep the game's list.", "填ID，用逗号分隔。留空则用游戏原有的。"),
        new("Its card comes first, and one card is always left for the day's draw. With {0} cards a day, {1} rewards at most can be always offered. Past that, the first ones in the file get the cards.", "它的卡排在最前，并且总会留一张卡给当天的抽取。每天 {0} 张卡时，最多 {1} 个奖励可以必定出现。超出时，文件里靠前的先占卡。"),
        new("It can be bought again, so it takes a card every day.", "它可以再次购买，所以每天都占一张卡。"),
        new("Always offered: it takes a card every day it can be offered, until you buy it", "必定出现：在能出现的每一天都占一张卡，直到你买下"),
        new("Any run", "任何模式"),
        new("Endless Mode only", "仅无尽模式"),
        new("As the game has it ({0})", "游戏原设（{0}）"),
        new("The game sent no characters.", "游戏没有发来角色。"),
        new("Stacks up to", "最多叠加"),
        new("times", "次"),
        new("Each time it is bought, its effect stacks once more, up to this many.", "每买一次，效果多叠加一层，最多到这个数。"),
        new("Can be offered and bought again after you own it", "拥有后还会出现，可以再次购买"),
        new("Text the player sees", "玩家看到的文字"),
        new("Description (Lv.{0})", "描述 (Lv.{0})"),
        new("Description", "描述"),
        new("Write the description from the numbers above", "根据上面的数字自动生成描述"),
        new("Level name (Lv.{0})", "等级名称 (Lv.{0})"),
        new("Untick the box to write your own text.", "取消勾选即可自己写文字。"),
        new("Empty boxes use the game's text, shown in grey.", "留空则使用游戏原文（灰色显示）。"),
        new("Delete this reward", "删除此奖励"),
        new("Reset this reward", "重置此奖励"),
        new("Unsaved changes", "有未保存的修改"),
        new("they apply when you save", "保存后立即生效"),
        new("saved", "已保存"),
        new("Replacing {0}", "替换 {0}"),
        new("Search by name, what it does, or a reward that uses it...", "按名称、效果或使用它的奖励搜索..."),
        new("All", "全部"),
        new("Close", "关闭"),
        new("The game only applies this in Endless mode.", "游戏只在无尽模式中生效。"),
        new("More Rewards runs this effect itself.", "由更多奖励自身实现。"),
        new("This effect has no numbers, so a reward with only this effect is the same at every level.", "此效果没有数值，所以只有此效果的奖励每级都一样。"),
        new("Numbers it takes", "数值"),
        new("Rewards that use it", "使用它的奖励"),
        new("Notes", "提示"),
        new("Search by pool number or a reward in it", "按卡池编号或其中的奖励搜索"),
        new("Up and Down to move, Enter to add, Esc to close", "上下键移动，回车添加，Esc 关闭"),
        new("No pool matches.", "没有匹配的卡池。"),
        new("Pools with rewards", "有奖励的卡池"),
        new("In the day draw", "在每日抽取中"),
        new("Empty pools", "空卡池"),
        new("These have no rewards in them yet.", "这些卡池里还没有奖励。"),
        new("Not in the day draw", "不在每日抽取中"),
        new("A reward that is only in these never shows up.", "只在这些卡池里的奖励永远不会出现。"),
        new("{0} and {1} more", "{0}，另有{1}个"),
        new("Empty", "空"),
        new("There is no free reward number left.", "没有可用的奖励编号了。"),
    };

    /// <summary>Every line above but the counts.</summary>
    public static IEnumerable<Phrase> Shown() => Names.Concat(What).Concat(Labels).Concat(Units).Concat(Screen);

    public static IEnumerable<Counted> Counts() => new[] { Levels, ReadsAt, Rewards, Points };

    /// <summary>The tab's words for the page, which rewards-tab.js reads from window.__slmrRewardsWords.</summary>
    public static EditorTabWords Words() => new("window.__slmrRewardsWords", Shown(), RewardFileText.Lines, Counts());
}

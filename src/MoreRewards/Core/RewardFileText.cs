using ExiledToolkit.Kit;

namespace MoreRewards.Core;

/// <summary>
/// The lines the Rewards tab writes into the game's reward files, in English and Chinese, keyed by the English: each
/// effect's description and level line, and a new reward's name. The card preview uses them too, since it shows a
/// reward as the game will. The game reads only these two languages, so a translation never changes them. {0|free ban}
/// fills in a number and writes "1 free ban" or "2 free bans" in English. The name does not end in Texts, so the
/// translation template leaves them out.
/// </summary>
public static class RewardFileText
{
    public static readonly Phrase[] Lines =
    {
        new("Wind turbine output increased by {0}%.", "风力发电机产电提高{0}%"),
        new("Interest on survival points +{0}%, and the most it pays a day +{1}.", "生存点回息比例提高{0}%，回息上限提高{1}点"),
        new("The rewards screen shows {0|more card}.", "生存规划多显示{0}张卡片"),
        new("Lock {0|more card} on the rewards screen.", "可多锁定{0}张卡片"),
        new("{0} free a day", "每天免费{0}次"),
        new("{0} free refresh every day.", "每天{0}次免费刷新"),
        new("{0} free refreshes every day.", "每天{0}次免费刷新"),
        new("{0|free ban} of cards you never want to see.", "获得{0}次免费禁用"),
        new("Win {0} to {1} survival points.", "随机获得{0}到{1}生存点"),
        new("A crate of supplies.", "获得一箱补给"),
        new("New reward", "新奖励"),
        new("{0} (copy)", "{0}（副本）"),
        new("Pick what it gives and its description shows up here.", "选好效果后，描述会显示在这里。"),
        new("Cost {0} survival point", "消耗 {0} 生存点"),
        new("Cost {0} survival points", "消耗 {0} 生存点"),
    };
}

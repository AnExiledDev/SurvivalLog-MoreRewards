using System.Text.RegularExpressions;
using ExiledToolkit.Core;
using ExiledToolkit.Kit;
using ExiledToolkit.Web;
using MoreRewards.Core;
using Xunit;

namespace MoreRewards.Tests;

public class TextsTests
{
    // A line with its Chinese missing, or a {0} only one language has, shows the player a broken sentence.
    [Fact]
    public void Every_line_has_both_languages_with_the_same_slots()
    {
        Assert.NotEmpty(TextsCheck.Collect(typeof(Texts)));
        Assert.Empty(TextsCheck.Problems(typeof(Texts)));
        Assert.NotEmpty(TextsCheck.Collect(typeof(RewardsTabTexts), typeof(RewardFileText)));
        Assert.Empty(TextsCheck.Problems(typeof(RewardsTabTexts), typeof(RewardFileText)));
    }

    // The Rewards tab's Chinese comes ahead of the reward editor's on its page, so a line both have must have the same
    // Chinese, or the editor's effects change their Chinese on this page only.
    [Fact]
    public void The_rewards_tab_lines_agree_with_each_other_and_the_reward_editor()
    {
        var counts = RewardsTabTexts.Counts().SelectMany(counted => new[] { counted.One, counted.Many });
        var tab = RewardsTabTexts.Shown().Concat(counts).Concat(RewardFileText.Lines).Select((phrase, i) => ("Rewards tab " + i, phrase));
        var editor = EditorWords.Shown().Concat(EditorGameText.Lines.Select(line => new Phrase(line.En, line.Zh))).Select((phrase, i) => ("Reward editor " + i, phrase));

        var problems = TextsCheck.Problems(tab.Concat(editor));
        Assert.True(problems.Count == 0, string.Join("\n", problems));
    }

    // rewards-tab.js keeps only the English. A screen line missing from the tab's words stays English in Chinese.
    [Fact]
    public void Every_line_the_rewards_tab_shows_is_in_its_words()
    {
        var tab = RewardsTabScriptText();
        var words = RewardsTabTexts.Shown().Concat(RewardsTabTexts.Counts().SelectMany(counted => new[] { counted.One, counted.Many }))
            .Concat(RewardFileText.Lines).Concat(EditorWords.Shown()).Select(phrase => phrase.En).ToHashSet();
        var shown = Regex.Matches(tab, @"\b(?:L|Lf)\('((?:[^'\\]|\\.)*)'").Select(match => match.Groups[1].Value.Replace("\\'", "'"));

        Assert.NotEmpty(shown);
        Assert.Empty(shown.Where(en => !words.Contains(en)).Distinct());
    }

    // page.js keeps only the English. A line it shows that the words leave out stays English for every player.
    [Fact]
    public void Every_line_the_page_shows_is_in_its_words()
    {
        var words = PageData.Words.Phrases.Select(phrase => phrase.En)
            .Concat(PageData.Words.Counts.SelectMany(counted => new[] { counted.One.En, counted.Many.En }))
            .ToHashSet();

        Assert.NotEmpty(PageLines());
        Assert.Empty(PageLines().Where(line => !words.Contains(line)));
    }

    // A word the page never shows is left over from an old version of the page, or the page lost a line.
    [Fact]
    public void Every_word_sent_to_the_page_is_on_it()
    {
        var page = PageScriptText();
        var sections = Texts.Page.Sections.Select(section => section.En).ToHashSet();
        var words = PageData.Words.Phrases.Select(phrase => phrase.En)
            .Concat(PageData.Words.Counts.SelectMany(counted => new[] { counted.One.En, counted.Many.En }))
            .Where(en => !sections.Contains(en));

        Assert.Empty(words.Where(en => !page.Contains("'" + en + "'")));
    }

    [Fact]
    public void A_list_of_names_uses_the_comma_of_its_language()
    {
        Assert.Equal("Axe, Saw", Blocker.List(new[] { "Axe", "Saw" }, Language.English));
        Assert.Equal("斧头、锯子", Blocker.List(new[] { "斧头", "锯子" }, Language.Chinese));
    }

    // The crate toast names each item with its count where each language puts it.
    [Fact]
    public void A_supply_crate_item_puts_its_count_where_each_language_reads_it()
    {
        var item = Texts.Toast.CrateItem.With(3, "Rope");

        Assert.Equal("3 Rope", item.Pick(false));
        Assert.Equal("Rope x3", item.Pick(true));
    }

    // A lottery pays 0 to 15 points and a ban can be set to cost 1, so these toasts can show a count of 1.
    [Fact]
    public void A_toast_about_one_survival_point_says_point()
    {
        Assert.Equal("Lottery ticket: 1 survival point", Texts.Toast.Lottery.Say(false, 1));
        Assert.Equal("Lottery ticket: 12 survival points", Texts.Toast.Lottery.Say(false, 12));
        Assert.Equal("Banning costs 1 survival point", Texts.Toast.BanCost.Say(false, 1));
        Assert.Equal("Ban removed: Axe, Saw (+1 survival point)", Texts.Toast.UnbannedRefund.Say(false, 1, "Axe, Saw"));
        Assert.Equal("已解除禁用：斧头（+3 生存点）", Texts.Toast.UnbannedRefund.Say(true, 3, "斧头"));
    }

    // The quoted English of every tr(), boldLine(), timed() and chip on the page.
    private static IReadOnlyList<string> PageLines()
    {
        var page = PageScriptText();
        var literal = @"'((?:[^'\\]|\\.)*)'";
        var patterns = new[]
        {
            @"\btr\(" + literal,
            @"\bboldLine\(\w+, " + literal,
            @"\btimed\([^,]+, " + literal + ", " + literal,
            @"\['\w+', " + literal + @"\]",
            @"\b(?:day|week|never): " + literal,
            @"\btr\(\w+ \? " + literal + " : " + literal,
        };

        return patterns
            .SelectMany(pattern => Regex.Matches(page, pattern).SelectMany(match => match.Groups.Cast<Group>().Skip(1).Where(group => group.Success).Select(group => group.Value)))
            .Distinct()
            .ToList();
    }

    private static string RewardsTabScriptText()
    {
        using var stream = typeof(TextsTests).Assembly.GetManifestResourceStream("MoreRewards.rewards-tab.js") ?? throw new InvalidOperationException("rewards-tab.js is not embedded in the test assembly");
        using var reader = new StreamReader(stream);

        return reader.ReadToEnd();
    }

    private static string PageScriptText()
    {
        using var stream = typeof(TextsTests).Assembly.GetManifestResourceStream("MoreRewards.page.js") ?? throw new InvalidOperationException("page.js is not embedded in the test assembly");
        using var reader = new StreamReader(stream);

        return reader.ReadToEnd();
    }
}

using System.Collections.Generic;

namespace MoreRewards.Core;

public enum Language
{
    English,
    Chinese,
}

/// <summary>
/// What the game knows about a reward that decides whether the player can get it now, as the game checks it in
/// SurvivalPlanningComponent.IsValidTalentId.
/// </summary>
/// <param name="IsAvailable">Config_Talent.Available: the game has the reward switched on.</param>
/// <param name="IsModeBlocked">The reward's DemoTwoMode or EndlessMode keeps it out of this kind of run, or the save keeps it (or a reward it needs) out (<see cref="SaveBlock"/>).</param>
/// <param name="OnlyFor">The characters it is for, by name, when it is not for the one being played; empty otherwise.</param>
/// <param name="MissingNeeds">The rewards it needs first that the player does not have, by name.</param>
/// <param name="FromDay">The first day it can be offered, 0 for any day.</param>
/// <param name="IsValid">The game's answer, which also covers conditions the mod does not spell out.</param>
public sealed record RewardFacts(
    bool IsAvailable,
    bool IsBanned,
    bool IsOwned,
    bool IsReget,
    bool IsModeBlocked,
    IReadOnlyList<string> OnlyFor,
    IReadOnlyList<string> MissingNeeds,
    int FromDay,
    bool IsValid);

/// <summary>Why the player cannot get a reward right now, in the game's language, or null when they can.</summary>
public static class Blocker
{
    /// <param name="allowsEarly">The shop sells rewards before their needs are met (at double price).</param>
    public static string? Why(RewardFacts facts, int day, Language language, bool allowsEarly = false)
    {
        var isChinese = language.IsChinese();

        if (!facts.IsAvailable) return Texts.Why.SwitchedOff.Pick(isChinese);

        if (facts.IsBanned) return Texts.Why.Banned.Pick(isChinese);

        if (facts.IsOwned && !facts.IsReget) return Texts.Why.Owned.Pick(isChinese);

        if (facts.IsModeBlocked) return Texts.Why.ModeBlocked.Pick(isChinese);

        if (facts.OnlyFor.Count > 0) return Texts.Why.OnlyFor.Say(isChinese, List(facts.OnlyFor, language));

        if (facts.FromDay > day) return Texts.Why.FromDay.Say(isChinese, facts.FromDay);

        if (facts.MissingNeeds.Count > 0)
        {
            if (allowsEarly) return null;

            return Texts.Why.Needs.Say(isChinese, List(facts.MissingNeeds, language));
        }

        return facts.IsValid ? null : Texts.Why.NotYet.Pick(isChinese);
    }

    public static string NoBuysLeft(Language language) => Texts.Why.NoBuysLeft.Pick(language.IsChinese());

    /// <summary>The names one after another, with the comma the language uses.</summary>
    public static string List(IEnumerable<string> names, Language language) => string.Join(Texts.ListComma.Pick(language.IsChinese()), names);

    public static bool IsChinese(this Language language) => language == Language.Chinese;
}

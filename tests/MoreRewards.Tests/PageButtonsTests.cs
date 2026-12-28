using Xunit;

namespace MoreRewards.Tests;

/// <summary>The mod's buttons on the rewards page: what is drawn on which cards, and what each click tells the plugin.</summary>
public class PageButtonsTests
{
    private const string Prefix = "slmod|morerewards|";

    private static PageScript Rewards(string cards, int points = 20, string setup = "")
    {
        var page = new PageScript();

        page.Run($"var frame = addRewardsFrame(); showRewards(frame, {cards}, {points}); setupWith({{{setup}}});");
        page.Tick();

        return page;
    }

    [Fact]
    public void The_page_asks_for_its_setup_while_the_rewards_screen_is_up_and_stops_once_told()
    {
        var page = new PageScript();

        page.Run("var frame = addRewardsFrame(); showCards(frame, 3);");
        page.Tick();

        Assert.Equal("needs setup", page.Take());

        page.Run("setupWith();");
        page.Tick();

        Assert.Equal("ok", page.Take());
    }

    [Fact]
    public void Nothing_asks_for_a_setup_when_the_rewards_screen_is_not_up()
    {
        var page = new PageScript();

        page.Tick();

        Assert.Equal("ok", page.Take());
    }

    [Fact]
    public void Only_cards_still_on_offer_get_a_ban_button()
    {
        var page = Rewards("[{id: 1, state: 'affordable', pinned: false}, {id: 2, state: 'bought', pinned: false}, {id: 3, state: 'affordable', pinned: true}, {id: 4, state: 'locked', pinned: false}]");

        Assert.Equal(1, page.Number("slotOf(frame, 0).querySelectorAll('button').filter(function (b) { return b.parentElement.classList.contains('mr-acts'); }).length"));
        Assert.False(HasActs(page, 1));
        Assert.False(HasActs(page, 2));
        Assert.False(HasActs(page, 3));
    }

    [Fact]
    public void Each_card_says_whether_it_lasts_the_run_acts_once_or_lasts_a_time()
    {
        var page = Rewards("[{id: 1, state: 'affordable', pinned: false}, {id: 2, state: 'affordable', pinned: false}, {id: 3, state: 'affordable', pinned: false}]", setup: "life: {1: 0, 3: 259200}");

        Assert.Equal("One-time", page.Text("slotOf(frame, 0).querySelector('.mr-life').textContent"));
        Assert.Equal("Permanent", page.Text("slotOf(frame, 1).querySelector('.mr-life').textContent"));
        Assert.Equal("3 days", page.Text("slotOf(frame, 2).querySelector('.mr-life').textContent"));
        Assert.True(page.Is("slotOf(frame, 2).querySelector('.mr-life').classList.contains('timed')"));
    }

    [Theory]
    [InlineData(-1, "en", "Permanent")]
    [InlineData(0, "en", "One-time")]
    [InlineData(259200, "en", "3 days")]
    [InlineData(432000, "zh", "持续5天")]
    [InlineData(86400, "en", "24 hours")]
    [InlineData(86400, "zh", "持续24小时")]
    [InlineData(3600, "en", "1 hour")]
    [InlineData(21600, "en", "6 hours")]
    [InlineData(1800, "en", "30 min")]
    public void A_timed_reward_reads_in_days_from_two_days_up_and_in_hours_below(int seconds, string lang, string label)
    {
        var page = new PageScript();

        page.Words(isChinese: lang == "zh");

        Assert.Equal(label, page.Text($"window.__slmorerewards.lifeLabel({seconds}).text"));
    }

    [Fact]
    public void The_shop_header_puts_its_numbers_inside_whole_sentences_in_the_game_language()
    {
        var page = Rewards("[{id: 11, state: 'affordable', pinned: false}]");

        page.Words(isChinese: true);
        page.Run("fire(frame.contentDocument.querySelector('.mr-shop-btn'), 'click'); window.__slmorerewards.shop({lang: 'zh', points: 20, rise: 25, left: 3, rows: [shopRow(5, 'Axe', 6)]});");

        Assert.Equal("当前价格：卡片价格 +25%今日还可购买 3拥有生存点：20", page.Text("frame.contentDocument.querySelector('.rate').textContent"));
        Assert.Equal("每次购买再涨 15%，每天重置", page.Text("frame.contentDocument.querySelector('.shop').querySelector('.ex-sub').textContent"));
        Assert.Equal("+25%,3,20", page.Text("frame.contentDocument.querySelector('.rate').querySelectorAll('b').map(function (b) { return b.textContent; }).join(',')"));
    }

    [Fact]
    public void The_ban_list_joins_names_with_the_comma_of_the_game_language()
    {
        var page = Rewards("[{id: 11, state: 'affordable', pinned: false}]");

        page.Words(isChinese: true);
        page.Run("fire(frame.contentDocument.querySelector('.mr-bans-btn'), 'click'); window.__slmorerewards.bans({lang: 'zh', refund: 50, rows: [{id: 30012, names: ['斧头', '锯子'], refund: 3}]});");

        Assert.Equal("斧头、锯子+3解除", page.Text("frame.contentDocument.querySelector('.mr-ban').textContent"));
    }

    [Fact]
    public void Labels_switched_off_draw_no_label()
    {
        var page = Rewards("[{id: 1, state: 'affordable', pinned: false}]", setup: "labels: false");

        Assert.False(page.Is("slotOf(frame, 0).querySelector('.mr-life')"));
    }

    [Fact]
    public void Ban_tells_the_plugin_the_card_and_its_slot()
    {
        var page = Rewards("[{id: 11, state: 'affordable', pinned: false}, {id: 12, state: 'too-expensive', pinned: false}]");

        page.Run("fire(slotOf(frame, 1).querySelector('.ban'), 'click');");

        Assert.Equal(Prefix + "ban|12|1", page.Text("posted.join(',')"));
    }

    [Fact]
    public void The_footer_has_shop_bans_and_settings_in_that_order_and_drops_the_ones_switched_off()
    {
        var page = Rewards("[{id: 11, state: 'affordable', pinned: false}]");
        const string buttons = "frame.contentDocument.querySelector('.mr-foot-btns').children.map(function (b) { return b.textContent; }).join(',')";

        Assert.Equal("Shop,Bans,Settings", page.Text(buttons));

        page.Run("setupWith({shop: false, ban: false});");
        page.Tick();

        Assert.Equal("Settings", page.Text(buttons));
    }

    [Fact]
    public void The_ban_list_opens_from_its_button_and_each_remove_names_its_ban()
    {
        var page = Rewards("[{id: 11, state: 'affordable', pinned: false}]");

        page.Run("fire(frame.contentDocument.querySelector('.mr-bans-btn'), 'click');");
        Assert.Equal(Prefix + "bans", page.Text("posted.join(',')"));

        page.Run("posted = []; window.__slmorerewards.bans({lang: 'en', refund: 50, rows: [{id: 30012, names: ['Axe', 'Saw'], refund: 3}, {id: 5, names: ['Rope'], refund: 0}]});");

        Assert.Equal(2, page.Number("frame.contentDocument.querySelectorAll('.mr-ban').length"));
        Assert.Equal("Axe, Saw+3Remove", page.Text("frame.contentDocument.querySelector('.mr-ban').textContent"));
        Assert.Contains("50%", page.Text("frame.contentDocument.querySelector('.mr-pane-note').textContent"));

        page.Run("fire(frame.contentDocument.querySelector('.mr-ban').querySelector('button'), 'click');");

        Assert.Equal(Prefix + "unban|30012", page.Text("posted.join(',')"));
    }

    [Fact]
    public void A_ban_list_nobody_asked_for_is_not_opened()
    {
        var page = Rewards("[{id: 11, state: 'affordable', pinned: false}]");

        page.Run("window.__slmorerewards.bans({lang: 'en', refund: 50, rows: []});");

        Assert.False(page.Is("frame.contentDocument.querySelector('.mr-pane-bans')"));
    }

    [Fact]
    public void An_empty_ban_list_says_nothing_is_banned()
    {
        var page = Rewards("[{id: 11, state: 'affordable', pinned: false}]");

        page.Run("fire(frame.contentDocument.querySelector('.mr-bans-btn'), 'click'); window.__slmorerewards.bans({lang: 'en', refund: 50, rows: []});");

        Assert.Equal("Nothing is banned this run.", page.Text("frame.contentDocument.querySelector('.mr-pane-none').textContent"));
    }

    private const string SettingsData = "{lang: 'en', rows: [" +
        "{key: 'General.Enabled', section: 'General', name: 'Enabled', kind: 'bool', value: 'true', min: 0, max: 0, options: [], desc: 'On', restart: true, shown: true}," +
        "{key: 'Shop.ShopPerDay', section: 'Shop', name: 'ShopPerDay', kind: 'int', value: '2', min: 0, max: 20, options: [], desc: 'How many', restart: false, shown: true}," +
        "{key: 'Shop.ShopReset', section: 'Shop', name: 'ShopReset', kind: 'choice', value: 'Day', min: 0, max: 0, options: ['Never', 'Day', 'Week'], desc: 'When', restart: false, shown: true}," +
        "{key: 'Shop.Hidden', section: 'Shop', name: 'Hidden', kind: 'bool', value: 'false', min: 0, max: 0, options: [], desc: 'x', restart: false, shown: false}]}";

    private static PageScript OpenSettings()
    {
        var page = Rewards("[{id: 11, state: 'affordable', pinned: false}]");

        page.Run($"fire(frame.contentDocument.querySelector('.mr-set-btn'), 'click'); posted = []; window.__slmorerewards.settings({SettingsData});");

        return page;
    }

    private static string Row(int index) => $"frame.contentDocument.querySelectorAll('.mr-setting')[{index}]";

    [Fact]
    public void The_settings_list_the_shown_ones_by_section_and_mark_a_restart()
    {
        var page = OpenSettings();

        Assert.Equal(3, page.Number("frame.contentDocument.querySelectorAll('.mr-setting').length"));
        Assert.Equal("General,Shop", page.Text("frame.contentDocument.querySelectorAll('h3').map(function (h) { return h.textContent; }).join(',')"));
        Assert.NotEqual("none", page.Text(Row(0) + ".querySelector('.rs').style.display"));
        Assert.Equal("none", page.Text(Row(1) + ".querySelector('.rs').style.display"));
    }

    [Fact]
    public void A_switch_sends_the_other_value()
    {
        var page = OpenSettings();

        page.Run("fire(" + Row(0) + ".querySelector('button'), 'click');");

        Assert.Equal(Prefix + "set|General.Enabled|false", page.Text("posted.join(',')"));
    }

    [Fact]
    public void A_number_steps_and_a_typed_one_is_held_to_its_range()
    {
        var page = OpenSettings();

        page.Run("var b = " + Row(1) + ".querySelectorAll('button'); fire(b[1], 'click'); fire(b[2], 'click'); fire(b[2], 'click');");
        page.Run("var box = " + Row(1) + ".querySelector('input'); box.value = '99'; fire(box, 'change'); box.value = 'abc'; fire(box, 'change');");

        Assert.Equal(Prefix + "set|Shop.ShopPerDay|1," + Prefix + "set|Shop.ShopPerDay|2," + Prefix + "set|Shop.ShopPerDay|3," + Prefix + "set|Shop.ShopPerDay|20", page.Text("posted.join(',')"));
    }

    [Fact]
    public void A_number_box_always_shows_the_number_the_setting_gets()
    {
        var page = OpenSettings();

        // A blank box used to set the lowest value; it and a box with no number in it change nothing.
        page.Run("var box = " + Row(1) + ".querySelector('input'); box.value = ' '; fire(box, 'change'); var blank = box.value; box.value = 'abc'; fire(box, 'change'); var word = box.value;");

        Assert.Equal("2,2", page.Text("[blank, word].join(',')"));
        Assert.Equal("", page.Text("posted.join(',')"));

        page.Run("box.value = '99'; fire(box, 'change');");

        Assert.Equal("20", page.Text("box.value"));
        Assert.Equal(Prefix + "set|Shop.ShopPerDay|20", page.Text("posted.join(',')"));
    }

    [Fact]
    public void Keys_typed_in_a_number_box_do_not_reach_the_game()
    {
        var page = OpenSettings();

        page.Run("frame.contentDocument.body.addEventListener('keydown', function () { reachedParent = true; }); var reachedParent = false;");
        page.Run("fire(" + Row(1) + ".querySelector('input'), 'keydown', 'e');");

        Assert.False(page.Is("reachedParent"));
    }

    [Fact]
    public void A_changed_number_can_go_back_to_its_default()
    {
        var page = OpenSettings();
        const string row = "{key: 'Shop.ShopPerDay', section: 'Shop', name: 'ShopPerDay', kind: 'int', value: VALUE, standard: '0', min: 0, max: 20, options: [], desc: 'x', restart: false, shown: true}";

        page.Run("window.__slmorerewards.settings({lang: 'en', rows: [" + row.Replace("VALUE", "'4'") + "]});");

        Assert.Equal("Default: 0", page.Text(Row(0) + ".querySelector('.to-default').textContent"));

        page.Run("fire(" + Row(0) + ".querySelector('.to-default'), 'click');");

        Assert.Equal(Prefix + "set|Shop.ShopPerDay|0", page.Text("posted.join(',')"));

        page.Run("window.__slmorerewards.settings({lang: 'en', rows: [" + row.Replace("VALUE", "'0'") + "]});");

        Assert.Equal("none", page.Text(Row(0) + ".querySelector('.to-default').style.display"));
    }

    [Fact]
    public void Quick_presses_on_plus_all_count_while_the_answers_come_in()
    {
        var page = OpenSettings();
        const string row = "{key: 'Shop.ShopPerDay', section: 'Shop', name: 'ShopPerDay', kind: 'int', value: VALUE, standard: '0', min: 0, max: 20, options: [], desc: 'x', restart: false, shown: true}";
        var plus = "fire(" + Row(0) + ".querySelectorAll('button').filter(function (node) { return node.textContent === '+'; })[0], 'click');";

        void Answer(string value) => page.Run("window.__slmorerewards.settings({lang: 'en', rows: [" + row.Replace("VALUE", "'" + value + "'") + "]});");

        Answer("5");
        page.Run(plus);
        page.Run(plus);
        Answer("6");
        page.Run(plus);
        Answer("7");
        Answer("8");

        Assert.Equal(string.Join(",", Prefix + "set|Shop.ShopPerDay|6", Prefix + "set|Shop.ShopPerDay|7", Prefix + "set|Shop.ShopPerDay|8"), page.Text("posted.join(',')"));
        Assert.Equal("8", page.Text(Row(0) + ".querySelector('input').value"));
    }

    [Fact]
    public void A_choice_sends_the_one_clicked()
    {
        var page = OpenSettings();

        page.Run("fire(" + Row(2) + ".querySelectorAll('button')[2], 'click');");

        Assert.Equal(Prefix + "set|Shop.ShopReset|Week", page.Text("posted.join(',')"));
    }

    [Fact]
    public void The_open_settings_are_drawn_again_with_the_new_values()
    {
        var page = OpenSettings();

        page.Run("window.__slmorerewards.settings({lang: 'en', rows: [{key: 'General.Enabled', section: 'General', name: 'Enabled', kind: 'bool', value: 'false', min: 0, max: 0, options: [], desc: 'On', restart: true, shown: true}]});");

        Assert.Equal(1, page.Number("frame.contentDocument.querySelectorAll('.mr-setting').length"));
        Assert.False(page.Is(Row(0) + ".querySelector('button').classList.contains('on')"));

        page.Run("frame.contentDocument.querySelector('.mr-pane-settings').hidden = true; window.__slmorerewards.settings(" + SettingsData + ");");

        Assert.Equal(1, page.Number("frame.contentDocument.querySelectorAll('.mr-setting').length"));
    }

    [Fact]
    public void The_ban_button_shows_its_cost()
    {
        var page = Rewards("[{id: 11, state: 'affordable', pinned: false}]", setup: "banCost: 3");

        Assert.Equal("Ban3", page.Text("slotOf(frame, 0).querySelector('.ban').textContent"));
    }

    [Fact]
    public void A_card_swapped_into_a_slot_gets_buttons_for_the_new_card()
    {
        var page = Rewards("[{id: 11, state: 'affordable', pinned: false}]");

        page.Run("stateOf(frame).cards[0] = {id: 99, state: 'affordable', pinned: false};");
        page.Tick();
        page.Run("fire(slotOf(frame, 0).querySelector('.ban'), 'click');");

        Assert.Equal(Prefix + "ban|99|0", page.Text("posted.join(',')"));
        Assert.Equal(1, page.Number("slotOf(frame, 0).querySelectorAll('.mr-acts').length"));
    }

    [Fact]
    public void With_more_locks_allowed_the_lock_button_asks_the_plugin_instead_of_the_game()
    {
        var page = Rewards("[{id: 11, state: 'affordable', pinned: true}, {id: 12, state: 'affordable', pinned: false}]", setup: "maxLocked: 3");

        var reachedGame = page.Is("fire(slotOf(frame, 1).querySelector('.pin-btn'), 'click')");

        Assert.False(reachedGame);
        Assert.Equal(Prefix + "pin|12|1", page.Text("posted.join(',')"));
        Assert.True(page.Is("rootOf(frame).classList.contains('slmr-locks')"));
        Assert.Equal("1/3", page.Text("frame.contentDocument.querySelector('.pin-count').textContent"));
        Assert.EndsWith("(1/3)", page.Text("slotOf(frame, 1).querySelector('.pin-tip').textContent"));
    }

    [Fact]
    public void When_every_lock_is_used_the_other_lock_buttons_show_as_full()
    {
        var page = Rewards("[{id: 11, state: 'affordable', pinned: true}, {id: 12, state: 'affordable', pinned: true}, {id: 13, state: 'affordable', pinned: false}]", setup: "maxLocked: 2");

        Assert.True(page.Is("rootOf(frame).classList.contains('slmr-full')"));
        Assert.False(page.Is("rootOf(frame).classList.contains('slmr-locks')"));
        Assert.StartsWith("All locks are in use", page.Text("slotOf(frame, 2).querySelector('.pin-tip').textContent"));
    }

    [Fact]
    public void With_one_lock_the_game_keeps_its_own_lock_button()
    {
        var page = Rewards("[{id: 11, state: 'affordable', pinned: false}]");

        Assert.True(page.Is("fire(slotOf(frame, 0).querySelector('.pin-btn'), 'click')"));
        Assert.Equal("", page.Text("posted.join(',')"));
        Assert.False(page.Is("frame.contentDocument.querySelector('.pin-count')"));
        Assert.False(page.Is("rootOf(frame).classList.contains('slmr-locks')"));
    }

    [Theory]
    [InlineData(0, 0.05, 10, 0)]
    [InlineData(10, 0.05, 10, 1)]
    [InlineData(100, 0.05, 10, 5)]
    [InlineData(1000, 0.05, 10, 10)]
    [InlineData(100, 0.29, 50, 29)]
    public void Interest_is_the_rate_rounded_down_at_least_one_and_at_most_the_cap(int points, double rate, int cap, int expected)
    {
        var page = new PageScript();

        Assert.Equal(expected, page.Number($"window.__slmorerewards.interest({points}, {rate.ToString(System.Globalization.CultureInfo.InvariantCulture)}, {cap})"));
    }

    [Fact]
    public void The_footer_shows_tomorrows_interest_and_what_leaving_cashes_out()
    {
        var page = Rewards("[{id: 11, state: 'affordable', pinned: false}]", points: 100, setup: "cashOut: 15");

        Assert.Equal("Interest tomorrow: +5Cash when you leave: $1500", page.Text("frame.contentDocument.querySelector('.mr-foot').textContent"));
    }

    [Fact]
    public void Leaving_cashes_out_first_and_still_leaves()
    {
        var page = Rewards("[{id: 11, state: 'affordable', pinned: false}]", setup: "cashOut: 15");

        Assert.True(page.Is("fire(frame.contentDocument.querySelector('.primary-btn'), 'click')"));
        Assert.Equal(Prefix + "cashout", page.Text("posted.join(',')"));
    }

    [Fact]
    public void Leaving_does_not_cash_out_when_cashing_out_is_off()
    {
        var page = Rewards("[{id: 11, state: 'affordable', pinned: false}]");

        page.Run("fire(frame.contentDocument.querySelector('.primary-btn'), 'click');");

        Assert.Equal("", page.Text("posted.join(',')"));
    }

    [Fact]
    public void The_shop_opens_only_when_the_player_asked_for_it()
    {
        var page = Rewards("[{id: 11, state: 'affordable', pinned: false}]");

        page.Run("window.__slmorerewards.shop({lang: 'en', points: 20, rise: 25, left: null, rows: [shopRow(5, 'Axe', 6)]});");

        Assert.False(page.Is("frame.contentDocument.body.querySelector('.shop')"));

        page.Run("fire(frame.contentDocument.querySelector('.mr-shop-btn'), 'click');");
        page.Run("window.__slmorerewards.shop({lang: 'en', points: 20, rise: 25, left: null, rows: [shopRow(5, 'Axe', 6)]});");

        Assert.Equal(Prefix + "shop", page.Text("posted.join(',')"));
        Assert.False(page.Is("frame.contentDocument.body.querySelector('.shop').hidden"));
        Assert.Contains("+25%", page.Text("frame.contentDocument.body.querySelector('.rate').textContent"));
    }

    private static PageScript OpenShop()
    {
        var page = Rewards("[{id: 11, state: 'affordable', pinned: false}]");

        page.Run("fire(frame.contentDocument.querySelector('.mr-shop-btn'), 'click');");
        page.Run("window.__slmorerewards.shop({lang: 'en', points: 20, rise: 25, left: null, rows: [shopRow(5, 'Axe', 6)]});");
        page.Run("var search = frame.contentDocument.body.querySelector('.shop-tools').querySelector('input'); posted = [];");

        return page;
    }

    [Fact]
    public void Clicking_into_the_shop_search_asks_the_game_for_the_keyboard_and_clicking_out_gives_it_back()
    {
        var page = OpenShop();

        page.Run("focusOn(search); runTimeouts();");

        Assert.Equal(Prefix + "focus|1", page.Text("posted.join(',')"));

        page.Run("blurFrom(search); runTimeouts();");

        Assert.Equal(Prefix + "focus|1," + Prefix + "focus|0", page.Text("posted.join(',')"));
    }

    [Fact]
    public void Closing_the_shop_while_typing_gives_the_keyboard_back()
    {
        var page = OpenShop();

        page.Run("focusOn(search); runTimeouts(); posted = [];");
        page.Run("fire(frame.contentDocument.body.querySelector('.shop').querySelector('.x'), 'click');");
        page.Tick();

        Assert.Equal(Prefix + "focus|0", page.Text("posted.join(',')"));
    }

    [Fact]
    public void Leaving_the_screen_while_typing_gives_the_keyboard_back()
    {
        var page = OpenShop();

        page.Run("focusOn(search); runTimeouts(); posted = []; removeFrame(frame);");
        page.Tick();

        Assert.Equal(Prefix + "focus|0", page.Text("posted.join(',')"));
    }

    [Fact]
    public void A_settings_number_box_asks_for_the_keyboard_too()
    {
        var page = OpenSettings();

        page.Run("focusOn(frame.contentDocument.querySelector('.mr-pane-settings').querySelector('input')); runTimeouts();");

        Assert.Equal(Prefix + "focus|1", page.Text("posted.join(',')"));
    }

    [Fact]
    public void No_shop_button_when_the_shop_is_off()
    {
        var page = Rewards("[{id: 11, state: 'affordable', pinned: false}]", setup: "shop: false");

        Assert.False(page.Is("frame.contentDocument.querySelector('.mr-shop-btn')"));
    }

    [Fact]
    public void The_shop_lists_what_can_be_bought_first_cheapest_first_and_greys_the_rest()
    {
        var page = new PageScript();
        const string data = "{points: 20, left: null, rows: [shopRow(1, 'Axe', 5), shopRow(2, 'Bow', 3), shopRow(3, 'Cart', 1, 'Banned this run'), shopRow(4, 'Dam', 50)]}";

        Assert.Equal("2,1,4,3", page.Text($"window.__slmorerewards.shopList({data}, {{query: '', cat: 'all'}}).rows.map(function (e) {{ return e.row.id; }}).join(',')"));
        Assert.Equal("2,1", page.Text($"window.__slmorerewards.shopList({data}, {{query: '', cat: 'all', onlyBuyable: true}}).rows.map(function (e) {{ return e.row.id; }}).join(',')"));
        Assert.True(page.Is($"window.__slmorerewards.shopList({data}, {{query: '', cat: 'all'}}).rows[2].isPoor"));
    }

    [Fact]
    public void Searching_the_shop_matches_names_and_descriptions_in_any_case()
    {
        var page = new PageScript();
        const string data = "{points: 20, left: null, rows: [shopRow(1, 'Axe', 5), shopRow(2, 'Bow', 3)]}";

        Assert.Equal("1", page.Text($"window.__slmorerewards.shopList({data}, {{query: '  AXE does '}}).rows.map(function (e) {{ return e.row.id; }}).join(',')"));
    }

    [Fact]
    public void Shop_categories_count_what_matches_and_an_empty_one_falls_back_to_all()
    {
        var page = new PageScript();
        const string data = "{points: 20, left: null, rows: [shopRow(1, 'Axe', 5, null, 'traps'), shopRow(2, 'Bow', 3, null, 'food'), shopRow(3, 'Cart', 3, null, 'food')]}";

        Assert.Equal("all3,food2,traps1", page.Text($"window.__slmorerewards.shopList({data}, {{query: ''}}).cats.map(function (c) {{ return c.key + c.count; }}).join(',')"));
        Assert.Equal("all", page.Text($"window.__slmorerewards.shopList({data}, {{query: 'axe', cat: 'food'}}).cat"));
    }

    [Fact]
    public void The_shop_filters_by_how_long_a_reward_lasts()
    {
        var page = new PageScript();
        const string data = "{points: 99, left: null, rows: [shopRow(1, 'Axe', 5, null, 'body', -1), shopRow(2, 'Bow', 3, null, 'body', 0), shopRow(3, 'Cart', 4, null, 'body', 86400), shopRow(4, 'Dam', 6, null, 'body', 259200)]}";

        Assert.Equal("all4,perm1,once1,timed2", page.Text($"window.__slmorerewards.shopList({data}, {{query: ''}}).lives.map(function (c) {{ return c.key + c.count; }}).join(',')"));
        Assert.Equal("3,4", page.Text($"window.__slmorerewards.shopList({data}, {{query: '', life: 'timed'}}).rows.map(function (e) {{ return e.row.id; }}).join(',')"));
        Assert.Equal("1", page.Text($"window.__slmorerewards.shopList({data}, {{query: '', life: 'perm'}}).rows.map(function (e) {{ return e.row.id; }}).join(',')"));
        Assert.Equal("2", page.Text($"window.__slmorerewards.shopList({data}, {{query: '', life: 'once'}}).rows.map(function (e) {{ return e.row.id; }}).join(',')"));
    }

    [Fact]
    public void Category_and_lasting_counts_follow_each_other_and_an_empty_choice_falls_back_to_all()
    {
        var page = new PageScript();
        const string data = "{points: 99, left: null, rows: [shopRow(1, 'Axe', 5, null, 'traps', -1), shopRow(2, 'Bow', 3, null, 'food', 0), shopRow(3, 'Cart', 4, null, 'food', -1)]}";

        Assert.Equal("all2,perm1,once1", page.Text($"window.__slmorerewards.shopList({data}, {{query: '', cat: 'food'}}).lives.map(function (c) {{ return c.key + c.count; }}).join(',')"));
        Assert.Equal("all2,food1,traps1", page.Text($"window.__slmorerewards.shopList({data}, {{query: '', life: 'perm'}}).cats.map(function (c) {{ return c.key + c.count; }}).join(',')"));
        Assert.Equal("all", page.Text($"window.__slmorerewards.shopList({data}, {{query: '', cat: 'traps', life: 'once'}}).cat"));
        Assert.Equal("all", page.Text($"window.__slmorerewards.shopList({data}, {{query: '', life: 'timed'}}).life"));
        Assert.Equal("2", page.Text($"window.__slmorerewards.shopList({data}, {{query: '', cat: 'traps', life: 'once'}}).rows.map(function (e) {{ return e.row.id; }}).join(',')"));
    }

    [Fact]
    public void Clicking_a_lasting_chip_in_the_shop_shows_only_that_kind()
    {
        var page = Rewards("[{id: 11, state: 'affordable', pinned: false}]");

        page.Run("fire(frame.contentDocument.querySelector('.mr-shop-btn'), 'click');");
        page.Run("window.__slmorerewards.shop({lang: 'en', points: 99, rise: 0, left: null, rows: [shopRow(1, 'Axe', 5, null, 'body', -1), shopRow(2, 'Bow', 3, null, 'body', 0)]});");
        page.Run("var lifeChips = frame.contentDocument.body.querySelector('.shop-life').children; fire(lifeChips[lifeChips.length - 1], 'click');");

        Assert.Equal("One-time1", page.Text("frame.contentDocument.body.querySelector('.shop-life').querySelector('.on').textContent"));
        Assert.Equal(1, page.Number("frame.contentDocument.body.querySelector('.shop-list').children.length"));
        Assert.Contains("Bow", page.Text("frame.contentDocument.body.querySelector('.shop-list').textContent"));
    }

    [Fact]
    public void With_no_buys_left_today_nothing_in_the_shop_can_be_bought()
    {
        var page = new PageScript();
        const string data = "{points: 20, left: 0, rows: [shopRow(1, 'Axe', 5)]}";

        Assert.Equal("No shop purchases left today", page.Text($"window.__slmorerewards.shopList({data}, {{query: ''}}).rows[0].why"));
    }

    [Fact]
    public void Buying_in_the_shop_asks_the_plugin_and_greyed_rewards_have_no_buy_button()
    {
        var page = OpenShop("[shopRow(5, 'Axe', 6), shopRow(6, 'Bow', 6, 'Banned this run')]");

        page.Run("posted.length = 0; var rows = frame.contentDocument.querySelectorAll('.sr'); fire(rows[0].querySelector('button'), 'click');");

        Assert.Equal(Prefix + "shopbuy|5", page.Text("posted.join(',')"));
        Assert.Equal("none", page.Text("rows[1].querySelector('button').style.display"));

        page.Run("posted.length = 0; fire(rows[1].querySelector('button'), 'click');");

        Assert.Equal("", page.Text("posted.join(',')"));
    }

    [Fact]
    public void A_reward_that_costs_too_much_says_how_many_points_are_missing()
    {
        var page = OpenShop("[shopRow(5, 'Axe', 900)]");

        Assert.Matches("^You need \\d+ more points$", page.Text("frame.contentDocument.querySelector('.sr').querySelector('.why').textContent"));
        Assert.Equal("none", page.Text("frame.contentDocument.querySelector('.sr').querySelector('button').style.display"));
    }

    [Fact]
    public void Typing_in_the_shop_search_stays_in_the_box_and_escape_closes_the_shop()
    {
        var page = OpenShop("[shopRow(5, 'Axe', 6)]");

        page.Run("var heard = false; frame.contentDocument.body.addEventListener('keydown', function () { heard = true; }); var input = frame.contentDocument.querySelector('input');");
        page.Run("fire(input, 'keydown', 'a'); fire(input, 'keydown', 'Escape');");

        Assert.False(page.Is("heard"));
        Assert.True(page.Is("frame.contentDocument.body.querySelector('.shop').hidden"));
    }

    [Fact]
    public void A_notice_shows_on_the_rewards_page_and_goes_away()
    {
        var page = Rewards("[{id: 11, state: 'affordable', pinned: false}]");

        page.Run("window.__slmorerewards.toast('All 3 locks are in use');");

        Assert.Equal("All 3 locks are in use", page.Text("frame.contentDocument.body.querySelector('.toast2').textContent"));

        page.Run("runTimeouts();");

        Assert.False(page.Is("frame.contentDocument.body.querySelector('.toast2')"));
    }

    // ===== UI size (Exiled's Toolkit) =====

    // Stands in for Exiled's Toolkit's window.ExiledUi and keeps what each call handed it.
    private const string FakeUi = "var handed = []; window.ExiledUi = { size: function (el, options) { handed.push({ el: el, options: options }); } }";

    private const string AskForShop = "fire(frame.contentDocument.querySelector('.mr-shop-btn'), 'click'); window.__slmorerewards.shop({lang: 'en', points: 20, rise: 25, left: null, rows: [shopRow(5, 'Axe', 6)]});";

    [Fact]
    public void The_shop_the_ban_list_and_the_settings_are_handed_to_the_toolkit_once_each_with_their_window_to_fit()
    {
        var page = Rewards("[{id: 11, state: 'affordable', pinned: false}]");
        page.Run(FakeUi);

        page.Run(AskForShop);
        page.Run("frame.contentDocument.body.querySelector('.shop').hidden = true;");
        page.Run(AskForShop);
        page.Run("fire(frame.contentDocument.querySelector('.mr-bans-btn'), 'click'); window.__slmorerewards.bans({lang: 'en', refund: 50, rows: []});");
        page.Run($"fire(frame.contentDocument.querySelector('.mr-set-btn'), 'click'); window.__slmorerewards.settings({SettingsData});");

        // A shop opened again is the one already built, so it is not handed twice.
        Assert.Equal("3", page.Text("handed.length"));
        Assert.Equal("3", page.Text("handed.filter(function (h) { return h.options.mod === 'MoreRewards'; }).length"));
        Assert.True(page.Is("handed[0].el === frame.contentDocument.body.querySelector('.shop')"));
        // The mask always fills the screen; the window on it is what must fit.
        Assert.True(page.Is("handed[0].options.fit === frame.contentDocument.body.querySelector('.shop-card')"));
        Assert.True(page.Is("handed[1].el === frame.contentDocument.body.querySelector('.mr-pane-bans')"));
        Assert.True(page.Is("handed[1].options.fit === frame.contentDocument.body.querySelector('.mr-pane-bans').querySelector('.mr-pane-card')"));
        Assert.True(page.Is("handed[2].el === frame.contentDocument.body.querySelector('.mr-pane-settings')"));
        Assert.True(page.Is("handed[2].options.fit === frame.contentDocument.body.querySelector('.mr-pane-settings').querySelector('.mr-pane-card')"));
    }

    [Fact]
    public void A_notice_is_handed_to_the_toolkit_and_never_shrunk()
    {
        var page = Rewards("[{id: 11, state: 'affordable', pinned: false}]");
        page.Run(FakeUi);

        page.Run("window.__slmorerewards.toast('All 3 locks are in use');");

        Assert.Equal("1", page.Text("handed.length"));
        Assert.True(page.Is("handed[0].el === frame.contentDocument.body.querySelector('.toast2')"));
        Assert.True(page.Is("handed[0].options.fit === false"));
    }

    [Fact]
    public void A_shop_the_page_lost_is_handed_again_when_it_is_built_anew()
    {
        var page = Rewards("[{id: 11, state: 'affordable', pinned: false}]");
        page.Run(FakeUi);
        page.Run(AskForShop);

        page.Run("frame.contentDocument.body.querySelector('.shop').remove();");
        page.Run(AskForShop);

        Assert.Equal("2", page.Text("handed.length"));
        Assert.True(page.Is("handed[1].el === frame.contentDocument.body.querySelector('.shop')"));
        Assert.True(page.Is("handed[1].options.fit === frame.contentDocument.body.querySelector('.shop-card')"));
    }

    [Fact]
    public void Before_the_toolkit_has_loaded_the_shop_waits_in_the_list_it_reads()
    {
        var page = Rewards("[{id: 11, state: 'affordable', pinned: false}]");

        page.Run(AskForShop);

        Assert.Equal("1", page.Text("window.__exiledUiWait.length"));
        Assert.True(page.Is("window.__exiledUiWait[0][0] === frame.contentDocument.body.querySelector('.shop')"));
        Assert.True(page.Is("window.__exiledUiWait[0][1].fit === frame.contentDocument.body.querySelector('.shop-card')"));
    }

    // ===== Load order (Exiled's Toolkit's page API) =====

    /// <summary>
    /// The game can run More Rewards' script before the Toolkit's. The page still lays out and decorates the cards, and
    /// its style, its clicks and its panels wait for the Toolkit; once its script loads they all go through, once each.
    /// </summary>
    [Fact]
    public void With_the_page_loaded_before_the_toolkit_its_style_clicks_and_panels_go_through_once_the_toolkit_arrives()
    {
        var page = new PageScript(isToolkitFirst: false);

        page.Run("var frame = addRewardsFrame(); showRewards(frame, [{id: 11, state: 'affordable', pinned: false}], 20); setupWith({});");
        page.Tick();
        page.Tick();
        page.Run(FakeUi);
        page.Run(AskForShop);

        Assert.True(page.Is("frame.contentDocument.querySelector('.mr-shop-btn')"));
        Assert.False(page.Is("frame.contentDocument.body.querySelector('.shop').hidden"));
        Assert.Equal(0, page.Number("styleCount(frame)"));
        Assert.Equal("", page.Text("posted.join(',')"));
        Assert.Equal("0", page.Text("handed.length"));

        page.LoadToolkit();

        Assert.Equal(1, page.Number("styleCount(frame)"));
        Assert.Equal(Prefix + "shop", page.Text("posted.join(',')"));
        Assert.Equal("1", page.Text("handed.length"));
        Assert.True(page.Is("handed[0].el === frame.contentDocument.body.querySelector('.shop')"));

        page.Tick();
        page.Tick();
        page.Run("fire(frame.contentDocument.querySelector('.mr-bans-btn'), 'click');");

        Assert.Equal(1, page.Number("styleCount(frame)"));
        Assert.Equal(Prefix + "shop," + Prefix + "bans", page.Text("posted.join(',')"));
    }

    /// <summary>A rewards page that reloads before the Toolkit's script has loaded gets its style once the script arrives.</summary>
    [Fact]
    public void A_page_reloaded_before_the_toolkit_arrives_gets_its_style_when_it_does()
    {
        var page = new PageScript(isToolkitFirst: false);

        page.Run("var first = addRewardsFrame(); showCards(first, 10);");
        page.Tick();
        page.Run("first.src = 'about:blank'; var second = addRewardsFrame(); showCards(second, 8);");
        page.Tick();
        page.Tick();

        Assert.Equal(0, page.Number("styleCount(second)"));

        page.LoadToolkit();

        Assert.Equal(1, page.Number("styleCount(second)"));
    }

    private static PageScript OpenShop(string rows)
    {
        var page = Rewards("[{id: 11, state: 'affordable', pinned: false}]");

        page.Run("fire(frame.contentDocument.querySelector('.mr-shop-btn'), 'click');");
        page.Run($"window.__slmorerewards.shop({{lang: 'en', points: 20, rise: 25, left: null, rows: {rows}}});");

        return page;
    }

    private static bool HasActs(PageScript page, int slot) => page.Is($"slotOf(frame, {slot}).querySelector('.mr-acts')");
}

/*
 * javascript Document  mh_collabo.js
 */

var css='';
if(isNF){css = '<link rel="stylesheet" href="css/style_nf.css"/>';}
else{css = '<link rel="stylesheet" href="css/style.css"/>';}
document.write(css);

$(document).ready(function(){
	
	var gaCategory = 'MHコラボ特設';
	/*
	*
	* シェアボタンの設定
	*
	*/
	var txt='モンスターハンターとのコラボ装備「レウスシリーズ」「レイアシリーズ」登場！',
	hashTag ='#DDON #PS3 #PS4';
	var lopt={};
	lopt.title=txt;
	lopt.url=location.href;
	$('a#js-tw').twlink({msg:txt + ' ' + lopt.url + ' ' + hashTag});
	$('a#js-fb').fblink({url:lopt.url});
	$('a#js-ln').lnlink(lopt);
	
	/*
	*
	* ビギナー誘導ボタンの設定
	*
	*/
	$(".btn_beginner a").addClass('on');
	$(".btn_beginner a").bind('webkitAnimationEnd', function(){
		var target = $(this);
		target.removeClass('on');
		setTimeout(function(){target.addClass('on');},3000);
    });
	
	/*
	*
	* pageTopボタンの挿入
	*
	*/
	if(!isNF || !isSP){
		$('body').append('<div id="pageTopBtn"><div class="_parts_ui_pageTop"><a href="#">ページTOP</a></div></div>');
		$('#pageTopBtn').click(function(){
			$('html, body').animate({scrollTop:0},'slow');
			return false;
		});
		$(window).scroll(function(){
			var n = $(this).scrollTop();
			if(n > 150){$('#pageTopBtn').css('right','10px');}
			else {$('#pageTopBtn').css('right','-120px');}
		});
	}
	
	/*
	*
	* キャンペーンお知らせ一覧の挿入
	*
	*/
	if(!isNF || !isSP){
		$.ajax({
			type:"get",
			url:"/api/info/toplist/2",
			success: function(date) {
				$('#footerContents').prepend('<div id="campaginNews"><div class="campaginNews_inr"><div class="title_campaginNews">イベント・キャンペーン</div></div><div class="_parts_border"></div>'+date+'</div>');
				$('#footerContents a').click(function(){
					var url = $(this)[0].href.replace('https://members.dd-on.jp/','');
					trackEvent(gaCategory , 'クリック' , 'ページ下部キャンペーンリンク(' + url + ')');
				});
			}
		});
	}
	
	/*
	*
	* クリックイベントの設定
	*
	*/
	$('#mv .btn_beginner a').click(function(){trackEvent(gaCategory ,'クリック','トップページ(初めての方はこちら)');});
	$('#bnr1').click(function(){trackEvent(gaCategory , 'クリック' , '「ぽかぽかネコマスク」お知らせ誘導');});
	$('#bnr2').click(function(){trackEvent(gaCategory , 'クリック' , '「ぽかぽかアイルー覚者あらわる！？」お知らせ誘導');});
	$('#bnr3').click(function(){trackEvent(gaCategory , 'クリック' , '「火竜の力纏いし覚者」お知らせ誘導');});
	
	
});
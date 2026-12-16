/*
*
* JavaScript Document manual.js
*
*/
var cookieName = "DDONbug";
var checkCategoryName='';
$(document).ready(function(){
	
	/* =============================================================================
	*
	* 左メニュー/ヘッダー/フッターの読み込み 共通
	*
	===============================================================================*/
	$.ajax({
        type: 'GET',
        url: '/component/members/menu.html',
        dataType: 'html',
        async: false,
		success: function(html){
			var headContents = String(html).split('<!--###loadContents###-->');
			$('#leftClm').html(headContents[1]);
			ajaxComplate();
		}
    });
	
	$.ajax({
		type: 'GET',
		url: '/component/base/headerContents.html',
		dataType: 'html',
		async: false,
		success: function(html){
			var headContents = String(html).split('<!--###loadContents###-->');
			$('#headerContents').html(headContents[1]);
			ajaxComplate();
		}
	});
	
	$.ajax({
		type: 'GET',
		url: '/component/base/footerContents.html',
		dataType: 'html',
		async: false,
		success: function(html){
			var footContents = String(html).split('<!--###loadContents###-->');
			$('#footerContents').html(footContents[1]);
			ajaxComplate();
		}
	});
	
	/* =============================================================================
	*
	* メニューアクティブ
	*
	===============================================================================*/
	tool.setGlobalActive('members');
	tool.setActive('bug');
	
	
	/* =============================================================================
	*
	* クッキーの制御
	*
	===============================================================================*/
	checkCategoryName = getCookie(cookieName);
	if(!checkCategoryName){
		checkCategoryName = '0';
		setBugCookie(cookieName , checkCategoryName);
	}
	$("#cate_sel").val(checkCategoryName);
	categoryFilter(checkCategoryName);
	
	/* =============================================================================
	*
	* プルダウンカスタム
	*
	===============================================================================*/
	$('#categoryPull').custumSelect();
	
	/* =============================================================================
	*
	* プルダウン選択　リスナー
	*
	===============================================================================*/
	if(isDroid){
		$('#cate_sel').bind('change', function(){
			categoryFilter($(this).val());
		});
	}
	else if(isiOS){
		$('#cate_sel').bind('blur', function(){
			categoryFilter($('.platform').val()[0]);
		});
	}
	else{
		$('#cate_sel').bind('change', function(){
			categoryFilter($(this).val());
		});
	}
	
});


var compN=0;
var bugList;
//var catN=0;
ajaxComplate = function(){
	compN++;
	if(compN==3){
		setPankuzu();
		bugList = $('#res ._parts_ui_bugPanel');
		
		/* =============================================================================
		*
		* leftClm と MainClm のmin-heightを併せる 共通
		*
		===============================================================================*/
		var leftClm = $('#leftClm');
		var mainClmInr = $('#MainClm ._parts_box');
		if($('#MainClm ._parts_box').hasClass('minHeight')){
			$('#MainClm ._parts_box').css('min-height',leftClm.height() + 'px');
		}
		
		/* =============================================================================
		*
		* サイドメニューの調整
		*
		===============================================================================*/
		setSlideMenu();
		
		/* =============================================================================
		*
		* グローバルメニューの制御
		*
		===============================================================================*/
		setGlobalNavi();
	}
}

categoryFilter = function(val){
	
	setBugCookie(cookieName , val);
	
	var n=0;
	bugList.hide();
	/* value name 取得 */
	var cat_text='';
	$('#cate_sel option').each(function(index, element) {
		if($(this)[0].value == val){cat_text = $(this)[0].innerHTML;}
	});
	
	if(val==0){
		bugList.show();
		n = bugList.length;
	}else{
		bugList.each(function(index, element) {
			if($(this).hasClass('cat_'+val)){
				$(this).show();
				n++;
			}
		});
	}
	$('#catText').html(cat_text + '　｜　検索結果(全'+ n + '件)');
	if(n==0){$('#not_bug_text').show();}
	else{$('#not_bug_text').hide();}
	
}


function setBugCookie(name, value, domain, path, expires, secure) {
	if (!name) return;
	var str = name + "=" + escape(value);
	
	if (domain) {
		if (domain == 1) domain = location.hostname.replace(/^[^\.]*/, "");
		//str += "; domain=" + domain;
	}
	if (path) {
		/*
		if (path == 1) path = location.pathname;
		str += "; path=" + path;
		*/
		//str += "; path=/";
	}
	
	str += "; path=/support/bug/";
	
	if (expires) {
		var nowtime = new Date().getTime();
		expires = new Date(nowtime + (60 * 1000 * expires));
		expires = expires.toGMTString();
		str += "; expires=" + expires;
	}
	if (secure && location.protocol == "https:") {
		str += "; secure";
	}
	document.cookie = str;
}





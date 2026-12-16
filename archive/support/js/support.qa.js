/*
*
* JavaScript Document manual.js
*
*/

var fileName = window.location.href.match(".+/(.+?)([\?#;].*)?$")[1];
$(document).ready(function(){
	
	/* =============================================================================
	*
	* スタートフラグのみ表示（初期表示用）　search.html
	*
	===============================================================================*/
	if(fileName=='search.html'){
		$('#searchBox ._parts_ui_qaPanel').hide();
		$('#searchBox .startFlg').show();
		var n = $('#searchBox .startFlg').length;
		$('#searchText').html('よくある質問(全'+n+'件)');
	}
	
	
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
    }).responseText;
	
	$.ajax({
		type: 'GET',
		url: '/component/base/headerContents.html',
		dataType: 'html',
		async: false,
		success: function(html){
			var headContents = String(html).split('<!--###loadContents###-->');
			$('#headerContents').html(headContents[1]);
			setPankuzu();
			ajaxComplate();
		}
	}).responseText;
	
	$.ajax({
		type: 'GET',
		url: '/component/base/footerContents.html',
		dataType: 'html',
		async: false,
		success: function(html){
			var footContents = String(html).split('<!--###loadContents###-->');
			$('#footerContents').html(footContents[1]);
		}
	}).responseText;
	
});

var compN=0;
ajaxComplate = function(){
	compN++;
	if(compN>=2){qaInit();}
}


qaInit = function(){
	
	/* =============================================================================
	*
	* サイドメニューの調整 共通
	*
	===============================================================================*/
	setSlideMenu();
	
	/* =============================================================================
	*
	* グローバルメニューの制御 共通
	*
	===============================================================================*/
	setGlobalNavi();
	
	/* =============================================================================
	*
	* メニューアクティブ 共通
	*
	===============================================================================*/
	tool.setGlobalActive('members');
	tool.setActive('qa');
	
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
	* 検索ボタンの制御 search.html
	*
	===============================================================================*/
	if(fileName=='search.html'){
	
		$('#categoryPull').custumSelect();	
	
		$('a#searchBtn').click(function(){
			var value = $('#cate_sel').val();
			var text  = $('#cate_sel option:selected').text();
			if(value){
				$('#searchBox ._parts_ui_qaPanel').hide();
				$('#searchBox .cat_'+value).show();
				
				var n = $('#searchBox .cat_'+value).length;
				$('#searchText').html( text +'　｜　検索結果(全'+n+'件)');
				
				
			}
			
		});
	
	}

}

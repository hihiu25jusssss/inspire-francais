const titles=[['Découvrez !','Entrez en contact !','Faites connaissance !','Organisez une sortie !','Parlez de votre quotidien !','Partagez vos expériences !','Donnez votre avis !','Informez-vous !'],['Entrez en relation !','Parlez de vous','Parlez de votre mode de vie','Envisagez l’avenir','Partagez','Engagez-vous','Réagissez','Voyagez']]
const starts=[[15,23,35,49,61,75,87,101],[15,27,41,53,67,79,93,105]]
const data=[
`Saluer|Chào hỏi và làm quen|Bonjour=xin chào;Salut=chào thân mật;Au revoir=tạm biệt;Bonsoir=chào buổi tối;Ça va ?=Bạn khỏe không?;un cahier=quyển vở;un stylo=bút mực;une chaise=cái ghế;un crayon=bút chì;un livre=quyển sách;un ordinateur=máy tính;un smartphone=điện thoại thông minh;une table=cái bàn;un tableau=bảng viết;une tablette=máy tính bảng|Bonjour, vous ___ bien ?|allez/vas/va|Xin chào, thầy cô có khỏe không?|Dùng vous với người lạ, thầy cô hoặc nhiều người. Với một người bạn, dùng tu và hỏi Tu vas bien ?
Épeler et compter|Đánh vần và đếm số|épeler=đánh vần;répéter=nhắc lại;lundi=thứ Hai;vingt=hai mươi;quatre-vingts=tám mươi;une lettre=chữ cái|Vous pouvez ___ votre nom, s’il vous plaît ?|épeler/épelez/épelle|Bạn có thể đánh vần họ của mình được không?|Sau pouvoir, động từ thứ hai giữ nguyên mẫu. Thử đánh vần tên bạn rồi đếm từ 0 đến 20.
Parler de la France et de la francophonie|Nước Pháp và cộng đồng Pháp ngữ|la France=nước Pháp;une capitale=thủ đô;francophone=nói tiếng Pháp;un drapeau=lá cờ;un pays=quốc gia|Paris est la ___ de la France.|capitale/langue/ville natale|Paris là thủ đô của Pháp.|Capitale là danh từ giống cái. Francophone chỉ người hay nơi sử dụng tiếng Pháp, chẳng hạn Montréal.
Se présenter|Giới thiệu bản thân|je m’appelle=tôi tên là;le prénom=tên riêng;le nom de famille=họ;étudiante=nữ sinh viên;vietnamienne=người Việt (nữ)|Je ___ étudiante à Hué.|suis/es/est|Tôi là sinh viên ở Huế.|Chia être theo chủ ngữ je suis, tu es, elle est. Khi nêu nghề nghiệp sau être, thường bỏ mạo từ.
Échanger des informations personnelles|Trao đổi thông tin cá nhân|habiter=sinh sống;parler=nói;une adresse=địa chỉ;une langue=ngôn ngữ;la ville=thành phố|___ est votre adresse e-mail ?|Quelle/Quel/Quels|Địa chỉ email của bạn là gì?|Quel hòa hợp với danh từ được hỏi. Adresse giống cái số ít nên dùng quelle.
Préciser des informations|Nói tuổi, ngày và số điện thoại|avoir=có;un an=một năm;le mois=tháng;réserver=đặt trước;le numéro=số|Nous ___ vingt ans.|avons/sommes/ont|Chúng tôi hai mươi tuổi.|Tiếng Pháp dùng avoir để nói tuổi. J’ai vingt ans chuyển sang số nhiều là Nous avons vingt ans.
Créer sa carte de visite|Làm danh thiếp và hồ sơ lớp|une carte de visite=danh thiếp;le métier=nghề nghiệp;une photo=ảnh;le téléphone=điện thoại;les coordonnées=thông tin liên hệ|Voici ___ carte de visite.|ma/mon/mes|Đây là danh thiếp của tôi.|Tính từ sở hữu phụ thuộc danh từ theo sau. Dùng ma carte, mon numéro, mes coordonnées. Viết danh thiếp ba dòng của bạn.
Parler de la famille|Giới thiệu gia đình|les parents=cha mẹ;le frère=anh hoặc em trai;la sœur=chị hoặc em gái;la fille=con gái;le fils=con trai|Voici ___ parents.|mes/ma/mon|Đây là bố mẹ tôi.|Parents ở số nhiều nên dùng mes. Để giới thiệu một người, nói C’est ma sœur.
Décrire une personne|Miêu tả một người|grand=cao;petite=thấp bé (nữ);gentille=tốt bụng (nữ);les cheveux=tóc;les yeux=mắt|Ma sœur est très ___.|gentille/gentil/gentils|Chị tôi rất tốt bụng.|Điều chỉnh tính từ theo giống và số. Gentil thành gentille khi mô tả một phụ nữ.
Échanger sur ses goûts|Trao đổi về sở thích|aimer=thích;adorer=rất thích;détester=ghét;la lecture=việc đọc sách;la musique=âm nhạc|J’adore ___ musique.|la/le/les|Tôi rất thích âm nhạc.|Sau aimer, adorer, détester dùng mạo từ xác định khi nói về sở thích nói chung.
Se présenter en vidéo|Tự giới thiệu qua video và viết thư|une vidéo=video;un message=tin nhắn;à bientôt=hẹn sớm gặp lại;amical=thân mật;écrire=viết|Salut Zoé, comment ___ ?|vas-tu/allez-tu/va-tu|Chào Zoé, bạn khỏe không?|Với bạn bè, dùng tu. Khi đảo ngữ, nối động từ và đại từ bằng dấu gạch ngang. Thử viết email ba câu.
S’informer sur un lieu|Tìm hiểu một địa điểm|la gare=nhà ga;un quartier=khu phố;près de=gần;loin de=xa;le musée=bảo tàng|Le café est près ___ musée.|du/de le/au|Quán cà phê gần bảo tàng.|De và le ghép thành du. Trước danh từ giống cái như gare, giữ de la.
Indiquer un chemin|Hỏi và chỉ đường|tout droit=thẳng về phía trước;à gauche=bên trái;à droite=bên phải;tourner=rẽ;la rue=đường phố|Madame, ___ à droite après la poste.|tournez/tourne/tourner|Thưa bà, hãy rẽ phải sau bưu điện.|Mệnh lệnh lịch sự dùng dạng vous nhưng bỏ chủ ngữ. Vous tournez thành Tournez.
Proposer une sortie|Rủ bạn đi chơi|sortir=đi chơi;demain=ngày mai;ce soir=tối nay;un rendez-vous=cuộc hẹn;le cinéma=rạp phim|On va ___ cinéma ce soir ?|au/à le/aux|Tối nay chúng mình đi xem phim nhé?|À và le ghép thành au. On dùng như chúng mình trong giao tiếp và chia động từ như il.
Préparer un itinéraire|Lập hành trình trong thành phố|un itinéraire=lộ trình;un arrêt=điểm dừng;à pied=đi bộ;ensuite=sau đó;traverser=băng qua|Je vais à la gare ___ pied.|à/en/par|Tôi đi bộ đến ga.|Ghi nhớ à pied, à vélo nhưng en bus và en métro. Mô tả đường đi bằng d’abord, ensuite, enfin.
Décrire son quotidien|Kể về một ngày thường|se lever=thức dậy;le matin=buổi sáng;prendre le petit déjeuner=ăn sáng;se coucher=đi ngủ;tous les jours=mỗi ngày|Je ___ lève à sept heures.|me/te/se|Tôi dậy lúc bảy giờ.|Đại từ phản thân thay đổi theo chủ ngữ. Je me lève, tu te lèves, il se lève.
Faire les courses|Mua thực phẩm|le marché=chợ;du pain=bánh mì;le lait=sữa;un kilo=một cân;combien=bao nhiêu|Je voudrais un kilo ___ pommes.|de/des/les|Tôi muốn một cân táo.|Sau một đơn vị đo lường, dùng de hoặc d’ trước tên thực phẩm. Ví dụ une bouteille d’eau.
Acheter des vêtements|Mua quần áo|un pantalon=quần dài;une robe=váy liền;la taille=cỡ đồ;essayer=thử đồ;cher=đắt|Je peux essayer ___ robe ?|cette/ce/cet|Tôi thử chiếc váy này được không?|Robe giống cái số ít đi với cette. Dùng ce pantalon và cet anorak cho giống đực.
Écrire une carte postale|Viết bưu thiếp và tin ngắn|une carte postale=bưu thiếp;les vacances=kỳ nghỉ;une annonce=tin rao;le soleil=mặt trời;bisous=hôn thân mến|Ici, il ___ très beau !|fait/est/a|Ở đây thời tiết rất đẹp!|Dùng il fait với beau, chaud, froid. Trên bưu thiếp hãy kể một hoạt động rồi kết bằng Bisous.
Faire une recette|Hướng dẫn nấu ăn|une recette=công thức nấu ăn;couper=cắt;mélanger=trộn;le sucre=đường;la farine=bột mì|Ajoutez ___ farine et mélangez.|de la/du/de le|Thêm bột mì rồi trộn đều.|Khi chưa nêu lượng cụ thể, dùng de la với danh từ giống cái, du với giống đực và de l’ trước nguyên âm.
Commander au restaurant|Gọi món tại nhà hàng|le menu=thực đơn;une entrée=món khai vị;le plat=món chính;l’addition=hóa đơn;un dessert=món tráng miệng|Je ___ le plat du jour, s’il vous plaît.|voudrais/veut/voulez|Cho tôi gọi món đặc biệt hôm nay.|Je voudrais là cách yêu cầu lịch sự. Cuối bữa có thể nói L’addition, s’il vous plaît.
Raconter un événement|Kể lại một sự kiện|hier=hôm qua;une fête=bữa tiệc;inviter=mời;d’abord=đầu tiên;enfin=cuối cùng|Hier, nous ___ organisé une fête.|avons/sommes/avez|Hôm qua chúng tôi tổ chức một bữa tiệc.|Passé composé của organiser gồm avoir ở hiện tại và phân từ organisé.
Écrire un article de blog|Viết bài blog và đánh giá quán ăn|un avis=nhận xét;le service=dịch vụ;délicieux=ngon;recommander=giới thiệu;une expérience=trải nghiệm|Les desserts sont ___.|délicieux/délicieuse/délicieuses|Các món tráng miệng rất ngon.|Dessert giống đực. Délicieux giữ đuôi x ở cả giống đực số ít và số nhiều. Nêu món ăn rồi giải thích đánh giá.
Conseiller|Đưa ra lời khuyên sức khỏe|avoir mal=bị đau;la tête=đầu;se reposer=nghỉ ngơi;le médecin=bác sĩ;boire=uống|J’ai mal ___ tête.|à la/au/aux|Tôi bị đau đầu.|Avoir mal à đi với mạo từ của bộ phận cơ thể. So sánh à la tête, au dos, aux pieds.
Proposer un projet|Đề xuất một kế hoạch|un projet=kế hoạch;prévoir=dự tính;ensemble=cùng nhau;prochain=tới;partir=khởi hành|Nous ___ partir samedi.|allons/allez/vont|Chúng tôi sẽ đi vào thứ Bảy.|Tương lai gần dùng aller ở hiện tại và một động từ nguyên mẫu. Với nous, chọn allons.
Raconter un voyage|Kể về chuyến đi|un voyage=chuyến đi;arriver=đến;la plage=bãi biển;un souvenir=kỷ niệm;visiter=tham quan|Léa est ___ à Nice hier.|arrivée/arrivé/arriver|Léa đến Nice hôm qua.|Arriver dùng trợ động từ être ở passé composé. Phân từ hòa hợp với Léa nên thêm e.
Laisser un message vocal|Để lại lời nhắn thoại và nhận xét|rappeler=gọi lại;un répondeur=hộp thư thoại;disponible=rảnh;un séjour=kỳ lưu trú;un conseil=lời khuyên|Tu peux ___ ce soir ?|me rappeler/me rappelle/me rappelles|Tối nay bạn gọi lại cho tôi được không?|Sau peux, đặt đại từ me ngay trước động từ nguyên mẫu. Khi nhắn thoại nhớ nêu tên và giờ gọi lại.
Expliquer son cursus|Giới thiệu quá trình học|les études=việc học;un diplôme=bằng cấp;une école=trường học;un stage=kỳ thực tập;depuis=từ khi|J’étudie ici ___ deux ans et je continue.|depuis/dans/il y a|Tôi học ở đây đã hai năm và vẫn học tiếp.|Depuis đi với hiện tại để chỉ việc bắt đầu trong quá khứ và còn tiếp tục.
Décrire un travail|Mô tả công việc|travailler=làm việc;un bureau=văn phòng;un collègue=đồng nghiệp;une entreprise=công ty;les horaires=giờ làm|Vous ___ dans une entreprise française ?|travaillez/travaillons/travaillent|Bạn làm ở một công ty Pháp à?|Với vous, phần lớn động từ đuôi -er nhận đuôi -ez. Hỏi thêm về giờ làm bằng Quels sont vos horaires ?
Se loger|Tìm chỗ ở|un logement=chỗ ở;le loyer=tiền thuê nhà;meublé=có nội thất;une chambre=phòng ngủ;louer=thuê|Je cherche ___ appartement meublé.|un/une/des|Tôi tìm một căn hộ có nội thất.|Appartement là danh từ giống đực số ít. Dùng un khi nói về căn hộ chưa xác định.
Créer son profil professionnel|Viết hồ sơ nghề nghiệp và tin cho thuê|le profil=hồ sơ;une compétence=kỹ năng;la formation=đào tạo;un emploi=việc làm;la location=việc cho thuê|Je suis ___ d’emploi.|à la recherche/au recherche/à recherche|Tôi đang tìm việc.|Học cả cụm être à la recherche de. Viết hồ sơ ngắn gồm nghề, kỹ năng và mục tiêu.`,
`Se présenter|Giới thiệu thông tin cá nhân|les coordonnées=thông tin liên hệ;célibataire=độc thân;un loisir=sở thích lúc rảnh;le domicile=nơi ở;la profession=nghề nghiệp|___ sont vos coordonnées ?|Quelles/Quels/Quelle|Thông tin liên hệ của bạn là gì?|Coordonnées là danh từ giống cái số nhiều. Chọn dạng tương ứng của quel và chú ý động từ sont.
Faire connaissance|Bắt chuyện và làm quen|se connaître=biết nhau;une passion=niềm đam mê;rencontrer=gặp gỡ;quelqu’un=ai đó;le temps libre=thời gian rảnh|Qu’est-ce que vous ___ le week-end ?|faites/font/faisons|Cuối tuần bạn làm gì?|Dùng qu’est-ce que trước chủ ngữ và động từ để hỏi về hoạt động. Faire có dạng đặc biệt vous faites.
Faire des prévisions|Đưa ra dự đoán|prévoir=dự đoán;l’avenir=tương lai;demain=ngày mai;probablement=có lẽ;dans dix ans=mười năm nữa|En 2050, les villes ___ différentes.|seront/serons/sera|Năm 2050 các thành phố sẽ khác.|Ở futur simple, être có gốc ser-. Chủ ngữ les villes tương đương elles nên thêm -ont.
Participer à une conversation|Tham gia hội thoại|pardon=xin lỗi;reprendre=tiếp lời;interrompre=ngắt lời;comprendre=hiểu;à mon tour=đến lượt tôi|Excusez-moi, ___ répéter ?|pourriez-vous/pourrait-vous/pourriez-tu|Xin lỗi, anh chị có thể nhắc lại không?|Dạng điều kiện pourriez-vous giúp lời đề nghị nhẹ nhàng. Sau đó dùng động từ nguyên mẫu.
Parler des relations familiales|Nói về quan hệ gia đình|s’entendre=hòa thuận;un proche=người thân;un beau-père=bố dượng hoặc bố chồng, bố vợ;se disputer=cãi nhau;une cousine=chị hoặc em họ|Je m’entends bien ___ ma cousine.|avec/chez/à|Tôi rất hợp với chị họ.|Học cả cụm bien s’entendre avec quelqu’un. Ở ngôi nous, nói nous nous entendons bien.
Décrire le passé|Miêu tả quá khứ|autrefois=ngày xưa;souvent=thường xuyên;l’enfance=tuổi thơ;à l’époque=hồi ấy;un souvenir=kỷ niệm|Quand j’étais enfant, je ___ souvent dehors.|jouais/jouer/jouions|Khi còn nhỏ tôi thường chơi ngoài trời.|Imparfait diễn tả thói quen trong quá khứ. Lấy nous jouons bỏ -ons rồi thêm -ais cho je.
Raconter une rencontre|Kể lại một cuộc gặp|soudain=đột nhiên;par hasard=tình cờ;croiser=tình cờ gặp;ressentir=cảm nhận;une rencontre=cuộc gặp|Je marchais quand j’___ vu Lina.|ai/avais été/étais|Tôi đang đi bộ thì nhìn thấy Lina.|Bối cảnh dùng imparfait. Sự kiện xen vào dùng passé composé, ở đây là j’ai vu.
Faire un discours amical|Phát biểu trong buổi gặp mặt|un discours=bài phát biểu;féliciter=chúc mừng;remercier=cảm ơn;lever son verre=nâng ly;le bonheur=hạnh phúc|Merci ___être venus !|d’/à/pour de|Cảm ơn các bạn đã đến!|Merci de đi với động từ nguyên mẫu. Với một việc đã xảy ra, dùng nguyên mẫu quá khứ như être venus.
Parler de son lieu de vie|Nói về nơi mình sống|le quartier=khu phố;un commerce=cửa hàng;animé=nhộn nhịp;pratique=tiện lợi;le centre-ville=trung tâm thành phố|C’est le quartier ___ j’habite.|où/qui/dont|Đó là khu phố tôi sống.|Đại từ quan hệ où thay cho cụm chỉ nơi chốn. J’habite dans ce quartier thành le quartier où j’habite.
Comparer des lieux de vie|So sánh các nơi ở|calme=yên tĩnh;un espace vert=khoảng xanh;le bruit=tiếng ồn;moins=ít hơn;autant de=lượng bằng nhau|Cette rue est plus calme ___ la mienne.|que/comme/de|Phố này yên tĩnh hơn phố tôi.|So sánh hơn với tính từ dùng plus + tính từ + que. So sánh ngang bằng dùng aussi + tính từ + que.
Décrire une expérience à l’étranger|Kể về trải nghiệm ở nước ngoài|à l’étranger=ở nước ngoài;s’installer=định cư;une habitude=thói quen;découvrir=khám phá;un séjour=thời gian lưu trú|J’ai vécu ___ Canada pendant un an.|au/en/aux|Tôi đã sống ở Canada một năm.|Dùng au trước tên nước giống đực mở đầu bằng phụ âm. So sánh au Canada, en France và aux États-Unis.
Écrire un e-mail amical|Viết thư kể chuyện cho bạn|cher ami=người bạn thân mến;une nouvelle=tin tức;raconter=kể lại;une réponse=câu trả lời;amitiés=thân mến|Je t’écris ___ te donner de mes nouvelles.|pour/par/à|Mình viết để kể bạn nghe tình hình của mình.|Dùng pour và động từ nguyên mẫu chỉ mục đích khi hai hành động cùng chủ ngữ. Mở thư bằng Cher Paul hoặc Chère Léa.
Demander de l’aide|Nhờ người khác giúp đỡ|un service=việc giúp đỡ;un coup de main=một tay giúp;le ménage=việc nhà;ranger=dọn dẹp;prêter=cho mượn|Tu ___ me donner un coup de main ?|pourrais/pourriez/pourraient|Bạn có thể giúp mình một tay không?|Conditionnel présent của pouvoir với tu là pourrais. Đây là cách nhờ bạn bè một cách lịch sự.
Conseiller|Khuyên nhủ và gợi ý|à ta place=nếu là bạn;un conseil=lời khuyên;éviter=tránh;essayer=thử;il vaut mieux=tốt hơn nên|À ta place, je ___ une pause.|ferais/ferait/ferions|Nếu là bạn tôi sẽ nghỉ một lát.|Sau à ta place, dùng conditionnel để gợi ý. Faire có gốc fer- và đuôi -ais với je.
Parler d’un lieu de travail|Mô tả nơi làm việc mong muốn|un poste=vị trí việc làm;une équipe=nhóm;un bureau=văn phòng;espérer=hy vọng;lumineux=sáng sủa|J’aimerais ___ dans une petite équipe.|travailler/travaille/travaillé|Tôi muốn làm việc trong một nhóm nhỏ.|J’aimerais theo sau bởi động từ nguyên mẫu để diễn tả mong muốn. Thử nêu hai đặc điểm của văn phòng lý tưởng.
Faire son CV|Soạn CV bằng tiếng Pháp|un CV=hồ sơ xin việc;une formation=quá trình đào tạo;un atout=thế mạnh;maîtriser=thành thạo;une expérience=kinh nghiệm|J’ai travaillé à Lyon ___ 2020 à 2023.|de/depuis/pour|Tôi làm ở Lyon từ năm 2020 đến 2023.|Dùng cặp de… à… cho khoảng thời gian có đầu và cuối. Viết kinh nghiệm gần nhất trước.
Écrire une biographie|Viết tiểu sử|naître=sinh ra;une œuvre=tác phẩm;publier=xuất bản;devenir=trở thành;la jeunesse=tuổi trẻ|Marie Curie est ___ en 1867.|née/né/naître|Marie Curie sinh năm 1867.|Naître dùng être ở passé composé. Née hòa hợp với chủ ngữ nữ số ít. Dùng en trước năm.
Raconter une expérience exceptionnelle|Kể một trải nghiệm đáng nhớ|inoubliable=khó quên;incroyable=khó tin;tellement=đến mức;une émotion=cảm xúc;heureusement=may mắn thay|C’était ___ beau que j’ai pleuré.|tellement/beaucoup/très|Cảnh đẹp đến nỗi tôi đã khóc.|Tellement + tính từ + que nối mức độ với hệ quả. Thay beau bằng émouvant để nói cảm động.
Décrire un projet de vie|Trình bày dự định tương lai|un rêve=ước mơ;un objectif=mục tiêu;avoir envie de=muốn;réussir=thành công;plus tard=sau này|Quand je ___ mes études, je voyagerai.|finirai/finir/finirons|Khi học xong tôi sẽ đi du lịch.|Với hai sự việc trong tương lai, sau quand có thể dùng futur simple. Finir giữ nguyên gốc và thêm -ai với je.
Écrire un poème|Viết một bài thơ ngắn|un vers=câu thơ;une rime=vần;le vent=gió;la mer=biển;le ciel=bầu trời|Quel mot rime avec « jour » ? ___|amour/soleil/vent|Từ nào vần với jour? Amour, tình yêu.|Vần dựa trên âm cuối. Jour và amour cùng kết thúc bằng âm /uʁ/. Hãy viết hai dòng có vần này.
S’engager|Nói về hoạt động cộng đồng|bénévole=tình nguyện;une association=hội;défendre=bảo vệ;une cause=mục tiêu xã hội;agir=hành động|Je participe ___ une collecte de vêtements.|à/de/pour|Tôi tham gia một đợt quyên góp quần áo.|Participer đi với à. Nêu lý do tham gia bằng parce que và một mệnh đề.
Caractériser des produits|Mô tả sản phẩm|le coton=vải bông;la matière=chất liệu;un objet=đồ vật;durable=bền;le cuir=da thuộc|C’est un sac ___ cuir.|en/à/pour|Đây là một chiếc túi bằng da.|Dùng en để chỉ chất liệu và à để chỉ công dụng. So sánh sac en cuir và sac à dos.
Parler de sa consommation|Thói quen tiêu dùng|acheter=mua;une dépense=khoản chi;d’occasion=đã qua sử dụng;économiser=tiết kiệm;un produit local=sản phẩm địa phương|Ces pommes sont locales, j’___ achète deux kilos.|en/les/y|Đây là táo địa phương, tôi mua hai cân.|Dùng en thay cho de + danh từ. Giữ lại lượng cụ thể sau động từ như deux kilos.
Demander un rendez-vous|Viết thư xin hẹn|un rendez-vous=cuộc hẹn;solliciter=đề nghị;une demande=yêu cầu;disponible=có thời gian;cordialement=trân trọng|Je souhaiterais ___ un rendez-vous.|obtenir/obtiens/obtenu|Tôi muốn xin một cuộc hẹn.|Dùng je souhaiterais và nguyên mẫu để đề nghị trang trọng. Gợi ý hai khung giờ rồi kết thư lịch sự.
S’informer|Tìm hiểu tin tức|la presse=báo chí;un journal=tờ báo;une source=nguồn tin;les actualités=tin thời sự;vérifier=kiểm tra|C’est un article ___ explique la situation.|qui/que/où|Đây là bài báo giải thích tình hình.|Qui thay chủ ngữ của explique. Nếu theo sau đã có chủ ngữ như je, có thể dùng que trong l’article que je lis.
Présenter un problème et proposer des solutions|Nêu vấn đề và đề xuất giải pháp|un problème=vấn đề;une solution=giải pháp;réduire=giảm;les déchets=rác thải;proposer=đề xuất|Il faudrait ___ les déchets.|réduire/réduit/réduisons|Chúng ta nên giảm lượng rác thải.|Il faudrait và nguyên mẫu đưa ra đề xuất chung. Nêu vấn đề cụ thể trước khi đề xuất hành động.
Donner son avis|Bày tỏ quan điểm|à mon avis=theo tôi;être d’accord=đồng ý;pourtant=tuy nhiên;un débat=cuộc tranh luận;penser=nghĩ|Je suis d’accord ___ toi.|avec/à/de|Tôi đồng ý với bạn.|Être d’accord avec đi cùng người mà bạn đồng tình. Sau đó giải thích bằng parce que.
Réagir sur un réseau social|Phản hồi trên mạng xã hội|un commentaire=bình luận;partager=chia sẻ;une publication=bài đăng;réagir=phản ứng;un lien=liên kết|Merci ___ ce lien très utile !|pour/avec/à|Cảm ơn vì đường dẫn rất hữu ích!|Dùng merci pour trước danh từ. Khi phản hồi, nêu điều bạn thích rồi đặt câu hỏi cụ thể.
Faire la promotion d’un voyage|Giới thiệu điểm du lịch|une destination=điểm đến;un paysage=phong cảnh;un circuit=chuyến tham quan;profiter de=tận hưởng;à ne pas manquer=không thể bỏ lỡ|___ les plages de Bretagne !|Découvrez/Découvres/Découvrent|Hãy khám phá các bãi biển ở Bretagne!|Dùng mệnh lệnh ngôi vous trong quảng bá đến nhiều người. Découvrir chia thành découvrez.
Décrire un projet de voyage|Mô tả kế hoạch du lịch|une étape=chặng đường;un trajet=hành trình;préparer=chuẩn bị;un départ=lúc khởi hành;la réservation=việc đặt chỗ|Léa dit ___ elle partira demain.|qu’/qui/où|Léa nói cô ấy sẽ đi vào ngày mai.|Dẫn lại câu trần thuật bằng dire que. Que lược âm thành qu’ trước elle.
Raconter une expérience de vie à l’étranger|Kể chuyện sống ở nước ngoài|s’adapter=thích nghi;la langue maternelle=tiếng mẹ đẻ;une coutume=phong tục;manquer=thiếu vắng;au début=lúc đầu|Au début, ma famille me ___.|manquait/manquais/manquaient|Lúc đầu tôi nhớ gia đình.|Trong ma famille me manquait, gia đình là chủ ngữ số ít còn me chỉ người cảm thấy nhớ. Dùng imparfait cho cảm xúc kéo dài.
Faire un carnet de voyage|Làm nhật ký hành trình|un carnet=sổ tay;une légende=chú thích ảnh;un dessin=hình vẽ;une impression=ấn tượng;une odeur=mùi hương|Voici les photos que j’ai ___ à Paris.|prises/pris/prise|Đây là những bức ảnh tôi chụp ở Paris.|Khi tân ngữ trực tiếp đứng trước avoir qua que, phân từ hòa hợp với nó. Les photos là giống cái số nhiều nên dùng prises.`]
const courses=data.map((book,b)=>book.split('\n').map((row,i)=>{
 const [name,vi,words,prompt,opts,tr,tip]=row.split('|'),unit=Math.floor((i+1-b)/4),n=i+1,page=starts[b][unit]+1+2*((i+1-b)%4-(unit===0&&!b?1:0))
 return {id:'A'+(b+1)+'-'+n,b,n,unit,page,name,vi,words:words.split(';').map(w=>w.split('=')),prompt,opts:opts.split('/'),tr,tip}
}))
const challenges=`Nhìn bốn ảnh ở hoạt động 2. Chọn tu hoặc vous cho từng cặp, rồi tự giới thiệu bằng câu Je m’appelle…
Đánh vần tên và đọc số điện thoại giả định. Sau đó viết thứ trong tuần bằng tiếng Pháp.
Chọn ba hình ở trang La France. Tìm tên tiếng Pháp và đặt một câu với C’est…
Đóng vai một sinh viên mới. Nêu tên, quốc tịch và nghề nghiệp trong ba câu.
Viết đoạn chat bốn dòng hỏi nơi ở và ngôn ngữ một người bạn sử dụng.
Đặt bàn qua điện thoại. Nêu ngày, số người và cách liên lạc.
Làm một danh thiếp giả định có họ tên, nghề nghiệp và thông tin liên lạc.
Vẽ sơ đồ gia đình. Dùng mon, ma và mes để giới thiệu ba người.
Chọn một nhân vật trong ảnh. Mô tả ngoại hình và tính cách bằng ba tính từ.
Kể hai sở thích và một điều bạn không thích. Hỏi lại người đối diện bằng Et toi ?
Viết email giới thiệu bản thân với bạn mới. Đọc thành tiếng trong 30 giây.
Chọn hai địa điểm trên bản đồ trong sách. Nêu vị trí của địa điểm này so với địa điểm kia.
Viết đường đi từ nhà đến quán gần nhất, dùng ba câu mệnh lệnh.
Rủ một người bạn đi xem phim. Đề xuất giờ, sau đó đổi giờ vì bạn ấy bận.
Lên hành trình ba điểm dừng. Thêm phương tiện đi lại và thời gian cho từng chặng.
Mô tả một ngày bằng bốn mốc giờ, bắt đầu bằng Je me lève…
Lập danh sách đi chợ cho hai người, ghi rõ số lượng. Tập hỏi giá từng món.
Chọn một bộ đồ trong ảnh và hỏi nhân viên về cỡ, màu sắc và giá.
Viết bưu thiếp bốn câu có địa điểm, thời tiết và một hoạt động.
Chọn món quen thuộc. Ghi nguyên liệu và ba bước nấu bằng câu mệnh lệnh.
Dựa vào thực đơn trong sách, gọi một món chính, đồ uống rồi xin hóa đơn.
Kể một buổi tiệc đã qua bằng ba câu có d’abord, ensuite và enfin.
Viết đánh giá ngắn về một quán ăn. Nhận xét món ăn, phục vụ và giá cả.
Đóng vai người bị đau đầu và người bạn. Nêu triệu chứng rồi đưa hai lời khuyên.
Rủ bạn lên kế hoạch cho cuối tuần. Dùng aller cùng hai động từ nguyên mẫu.
Kể chuyến đi gần nhất bằng một câu với être và hai câu với avoir.
Để lại lời nhắn 20 giây. Nhắc tên, lý do và thời gian bạn muốn được gọi lại.
Giới thiệu ngành học, thời gian học và bằng cấp bạn muốn đạt được.
Phỏng vấn bạn cùng lớp về nơi làm việc, giờ làm và nhiệm vụ.
Soạn tin tìm căn hộ. Nêu khu vực, số phòng và giá thuê tối đa.
Viết hồ sơ ba dòng để tìm việc. Chọn hai kỹ năng phù hợp với công việc.
Tạo hồ sơ cá nhân giả định. Đặt ba câu hỏi để lấy thông tin còn thiếu.
Bắt chuyện với người cùng sở thích. Dùng một câu hỏi mở và một câu hỏi tiếp nối.
Đưa ba dự đoán về thành phố của bạn sau mười năm. Chia động từ ở futur simple.
Diễn một cuộc trò chuyện trong đó bạn xin nhắc lại, xác nhận rồi xin phép nói tiếp.
Chọn hai người trong một gia đình. Mô tả họ hợp nhau ở điểm nào và thường bất đồng điều gì.
Viết bốn câu về nơi bạn sống thời nhỏ. Dùng imparfait để kể thói quen.
Kể lần gặp một người bạn. Tả bối cảnh bằng imparfait, sau đó kể sự kiện chính bằng passé composé.
Chuẩn bị lời chúc mừng 30 giây, gồm lời cảm ơn và một kỷ niệm chung.
Mô tả khu phố của bạn bằng một câu với où. Kể tên hai tiện ích gần nhà.
So sánh hai khu phố về giao thông, độ yên tĩnh và giá cả.
Kể về một thói quen bạn đã thay đổi khi đến một nơi mới. Nêu rõ thời gian và địa điểm.
Viết email ngắn kể về nơi ở mới. Thêm một câu hỏi thăm và một lời kết.
Viết hai lời nhờ giúp dọn nhà, một cho người thân và một cho người lạ.
Một người bạn thường mệt vì thiếu ngủ. Hãy đưa hai gợi ý bằng À ta place và Il vaut mieux.
Mô tả văn phòng lý tưởng. Nêu mong muốn về không gian và đồng nghiệp.
Viết một mục kinh nghiệm bằng tiếng Pháp, gồm mốc thời gian và hai kỹ năng.
Viết tiểu sử của một tác giả yêu thích. Sắp xếp ba sự kiện theo thứ tự thời gian.
Kể một trải nghiệm bất ngờ. Diễn tả cảm xúc và hệ quả bằng tellement… que.
Viết hai mục tiêu cho năm tới và điều bạn sẽ làm khi đạt được mỗi mục tiêu.
Viết bốn câu thơ về biển. Tìm hai từ có âm cuối giống nhau.
Chọn một hoạt động tình nguyện. Giải thích lý do bạn muốn tham gia.
Mô tả một đồ vật nhưng giấu tên. Nêu chất liệu, kích thước và công dụng để người khác đoán.
Kể hai món bạn thường mua và số lượng. Thay tên món bằng en trong câu trả lời.
Viết thư xin gặp giáo viên. Nêu lý do, hai khung giờ và lời chào kết.
Chọn một bản tin. Ghi nguồn, ngày đăng và tóm tắt sự kiện bằng hai câu.
Nêu một vấn đề trong khu phố. Đưa ra hai giải pháp bắt đầu bằng Il faudrait.
Bày tỏ ý kiến về việc dùng điện thoại trong lớp và đưa một lý do phản biện.
Viết bình luận lịch sự dưới một bài đăng. Cảm ơn, nêu ý kiến và hỏi thêm thông tin.
Viết ba câu quảng bá một điểm đến. Mở đầu bằng Découvrez và nêu hai hoạt động.
Lên lịch trình ba ngày. Thuật lại đề xuất của một người bạn bằng dire que.
Kể cảm xúc những ngày đầu sống xa nhà và một sự kiện giúp bạn thích nghi.
Viết một trang nhật ký hành trình. Tả một âm thanh, một mùi hương và đặt chú thích cho ảnh.`.split('\n')

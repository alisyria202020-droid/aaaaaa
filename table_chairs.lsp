;; طاولة + 4 كراسي + أبعاد  (الوحدات: سم)
;; التحميل: APPLOAD أو اسحب الملف إلى الأوتوكاد، ثم اكتب الأمر: TBL
(defun c:TBL ( / p x y tw th cw gap os)
  (setq p (getpoint "\nاختر الزاوية السفلية اليسرى للطاولة: "))
  (if p
    (progn
      (setq x (car p) y (cadr p)
            tw 90  th 110   ; عرض وطول الطاولة
            cw 45           ; مقاس الكرسي (مربع)
            gap 8           ; المسافة بين الكرسي والطاولة
            os (getvar "OSMODE"))
      (setvar "OSMODE" 0)
      (initget "Yes No")
      (if (= (getkword "\nDraw table rectangle too? [Yes/No] <No>: ") "Yes")
        (command "_.RECTANG" (list x y) (list (+ x tw) (+ y th))))
      ;; كرسيان يسار + كرسيان يمين
      (command "_.RECTANG" (list (- x gap cw) (+ y 7)) (list (- x gap) (+ y 7 cw)))
      (command "_.RECTANG" (list (- x gap cw) (- (+ y th) 7 cw)) (list (- x gap) (- (+ y th) 7)))
      (command "_.RECTANG" (list (+ x tw gap) (+ y 7)) (list (+ x tw gap cw) (+ y 7 cw)))
      (command "_.RECTANG" (list (+ x tw gap) (- (+ y th) 7 cw)) (list (+ x tw gap cw) (- (+ y th) 7)))
      ;; أبعاد الطاولة
      (command "_.DIMLINEAR" (list x y) (list (+ x tw) y) (list x (- y 35)))
      (command "_.DIMLINEAR" (list (+ x tw) y) (list (+ x tw) (+ y th)) (list (+ x tw gap cw 35) y))
      ;; أبعاد كرسي (عرض وعمق) والمسافة للطاولة
      (command "_.DIMLINEAR" (list (- x gap cw) (+ y 7)) (list (- x gap) (+ y 7)) (list x (- y 12)))
      (command "_.DIMLINEAR" (list (- x gap cw) (+ y 7)) (list (- x gap cw) (+ y 7 cw)) (list (- x gap cw 30) y))
      (command "_.DIMLINEAR" (list (- x gap) (+ y th -30)) (list x (+ y th -30)) (list x (+ y th 25)))
      (setvar "OSMODE" os)
      (princ "\nتم.")))
  (princ))
(princ "\nاكتب TBL لرسم الطاولة والكراسي.")

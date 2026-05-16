set startDate to (current date) - (time of (current date))
set endDate to startDate + (30 * days)
set output to "{"
set output to output & "\"events\": ["
set first to true

tell application "Calendar"
	repeat with cal in calendars
		set calName to name of cal
		try
			set evts to (every event of cal whose start date >= startDate and start date <= endDate)
		on error
			set evts to {}
		end try
		repeat with evt in evts
			if not first then
				set output to output & ","
			end if
			set first to false
			set evtStart to start date of evt
			set evtEnd to end date of evt
			set evtTitle to summary of evt
			set evtDesc to ""
			try
				set evtDesc to description of evt
			end try
			set evtLoc to ""
			try
				set evtLoc to location of evt
			end try
			
			set y to year of evtStart
			set m to (month of evtStart as integer)
			set d to day of evtStart
			set h to hours of evtStart
			set mins to minutes of evtStart
			
			set ey to year of evtEnd
			set em to (month of evtEnd as integer)
			set ed to day of evtEnd
			set eh to hours of evtEnd
			set emins to minutes of evtEnd
			
			set mStr to text -2 thru -1 of ("0" & m)
			set dStr to text -2 thru -1 of ("0" & d)
			set hStr to text -2 thru -1 of ("0" & h)
			set minStr to text -2 thru -1 of ("0" & mins)
			set ehStr to text -2 thru -1 of ("0" & eh)
			set eminStr to text -2 thru -1 of ("0" & emins)
			set emStr to text -2 thru -1 of ("0" & em)
			set edStr to text -2 thru -1 of ("0" & ed)
			
			set startISO to (y as string) & "-" & mStr & "-" & dStr & "T" & hStr & ":" & minStr
			set endISO to (ey as string) & "-" & emStr & "-" & edStr & "T" & ehStr & ":" & eminStr
			set dateKey to (y as string) & "-" & mStr & "-" & dStr
			
			set output to output & "{"
			set output to output & "\"title\": \"" & evtTitle & "\","
			set output to output & "\"start\": \"" & startISO & "\","
			set output to output & "\"end\": \"" & endISO & "\","
			set output to output & "\"date\": \"" & dateKey & "\","
			set output to output & "\"calendar\": \"" & calName & "\","
			set output to output & "\"location\": \"" & evtLoc & "\","
			set output to output & "\"description\": \"" & evtDesc & "\""
			set output to output & "}"
		end repeat
	end repeat
end tell
set output to output & "]"
set output to output & "}"
return output

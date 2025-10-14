
-- Create Viking sprite
local filename = app.params.filename or "viking.aseprite"
local sprite = Sprite(filename)
if sprite then
  local centerX = sprite.width / 2
  local centerY = sprite.height / 2
  
  -- Draw Viking sprite
  for y = 0, sprite.height - 1 do
    for x = 0, sprite.width - 1 do
      local distance = math.sqrt((x - centerX)^2 + (y - centerY)^2)
      if distance <= math.min(sprite.width, sprite.height) / 3 then
        if y < centerY - sprite.height / 6 then
          sprite:putPixel(x, y, Color(139, 69, 19, 255)) -- Brown helmet
        elseif y < centerY + sprite.height / 6 then
          sprite:putPixel(x, y, Color(253, 188, 180, 255)) -- Skin
        else
          sprite:putPixel(x, y, Color(192, 192, 192, 255)) -- Silver armor
        end
      end
    end
  end
  sprite:saveAs(filename)
end

# Findings: Domino Multiplayer

## Game Rules (Standard Draw Domino)
- Double-6 set (28 tiles)
- 2 players: 7 tiles each | 3-4 players: 5 tiles each
- Highest double starts, then turns clockwise
- Match tile end to open ends on board
- If can't play, draw from boneyard until playable
- Game ends when: player empties hand (wins) OR all blocked (lowest pip count wins)
- Scoring: sum of opponent's remaining pips

## Supabase Free Tier Limits
- 500MB database
- 5GB bandwidth
- 2M realtime messages/month
- 50,000 monthly active users
- Perfect for this project

## Multiplayer Architecture
- Room code (6-char alphanumeric)
- Host creates room → gets code → shares with friends
- Game state stored in Supabase DB
- Realtime subscriptions sync all players
- API routes handle game actions (play tile, draw, pass)

## Research Needed
- [x] Domino rules confirmed
- [ ] Supabase Realtime broadcast vs. presence
- [ ] Tailwind animations for tile placement

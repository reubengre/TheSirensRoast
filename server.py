from aiohttp import web, WSMsgType
import json, secrets
rooms={}
async def socket(req):
    room=req.match_info['room']
    group=rooms.setdefault(room,{})
    ws=web.WebSocketResponse(heartbeat=15,max_msg_size=500000)
    await ws.prepare(req)
    if len(group)>=4:
        await ws.send_json({'full':True})
        return await ws.close()
    uid=secrets.token_hex(4)
    group[uid]=ws
    async def roster():
        for key,p in list(group.items()):
            if not p.closed: await p.send_json({'id':key,'ids':list(group)})
    try:
        await roster()
        async for msg in ws:
            if msg.type!=WSMsgType.TEXT: break
            data=json.loads(msg.data)
            host=next(iter(group))
            if uid==host:
                for key,p in list(group.items()):
                    if key!=uid and not p.closed: await p.send_str(msg.data)
            else: await group[host].send_json({'from':uid,'input':data})
    finally:
        group.pop(uid,None)
        if group: await roster()
        else: rooms.pop(room,None)
    return ws
app=web.Application()
app.router.add_get('/party/{room}',socket)
app.router.add_get('/',lambda req:web.FileResponse('game/index.html'))
app.router.add_static('/','game')
web.run_app(app,port=3000)

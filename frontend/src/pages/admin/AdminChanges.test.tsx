// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach,beforeEach,expect,it,vi } from "vitest";
const http=vi.hoisted(()=>({get:vi.fn(),patch:vi.fn(),post:vi.fn()}));
vi.mock("@/lib/api",()=>({api:http,errorMessage:(e:Error)=>e.message}));
import { AdminDamagesPage } from "./AdminOperationsPages";
import { AdminContentPage } from "./AdminContentPage";
let root:Root,container:HTMLDivElement,client:QueryClient;
beforeEach(()=>{vi.resetAllMocks();vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT",true);container=document.createElement("div");document.body.append(container);root=createRoot(container);client=new QueryClient({defaultOptions:{queries:{retry:false},mutations:{retry:false}}});http.patch.mockResolvedValue({data:{}});});
afterEach(async()=>{await act(async()=>root.unmount());container.remove();client.clear();vi.unstubAllGlobals();});
const render=(element:React.ReactNode)=>act(async()=>root.render(<QueryClientProvider client={client}><MemoryRouter>{element}</MemoryRouter></QueryClientProvider>));
const waitFor=(assertion:()=>void)=>vi.waitFor(async()=>{await act(async()=>{await new Promise(r=>setTimeout(r,0));});assertion();});
it("Admin nhìn thấy ảnh hư hại và mở được ảnh lớn",async()=>{http.get.mockResolvedValue({data:{data:[{id:"d",description:"Vỡ vật dụng trang trí",quantity:1,status:"PENDING",createdAt:"2026-11-18T08:00:00Z",reporter:{fullName:"Nhân viên"},contract:{contractCode:"HD-TEST"},assignment:{title:"Ca thử",photos:[{id:"photo",url:"/uploads/damage-test.png"}]}}]}});await render(<AdminDamagesPage/>);await waitFor(()=>expect(container.querySelector('img[alt="Ảnh bằng chứng hư hại"]')).not.toBeNull());expect(container.querySelector('a[target="_blank"]')?.getAttribute("href")).toContain("/uploads/damage-test.png");});
it("nội dung chỉnh trực tiếp trong Admin, không có nhập xuất bảng tính",async()=>{http.get.mockResolvedValue({data:{data:[{id:"content",key:"home.title",section:"home",label:"Tiêu đề",type:"TEXT",value:"Trước",isActive:true}]}});await render(<AdminContentPage/>);await waitFor(()=>expect(container.querySelector("textarea")).not.toBeNull());expect(container.textContent).not.toMatch(/Excel|Nhập Excel|Tải Excel/);await act(async()=>{const input=container.querySelector("textarea")!;Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value")!.set!.call(input,"Nội dung mới");input.dispatchEvent(new Event("input",{bubbles:true}));});await act(async()=>container.querySelector<HTMLButtonElement>('button[title="Lưu nội dung"]')!.click());expect(http.patch).toHaveBeenCalledWith("/site-content/content",expect.objectContaining({value:"Nội dung mới"}));});
